import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  authenticateStaffCredentialsAsync,
  findStaffByRoleForPreview,
  getServerAdminSession,
  signAdminSession,
  updateStaffPassword,
} from "@/lib/adminAuth";
import {
  appendAudit,
  isTursoCloudConnected,
  loadHospitalSnapshot,
  saveHospitalSnapshot,
} from "@/lib/adminStore";
import { INITIAL_STAFF_ACCOUNTS, type AdminRole } from "@/lib/adminTypes";
import {
  checkRateLimit,
  clearRateLimit,
  extractClientIp,
  recordRateLimitFailure,
} from "@/lib/patientAuth";
import { isR2Configured } from "@/lib/r2Storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json({
      authenticated: false,
      demoLoginEnabled: process.env.ADMIN_DISABLE_DEMO_LOGIN !== "true",
      tursoConnected: isTursoCloudConnected(),
      r2Connected: isR2Configured(),
    });
  }
  const snap = await loadHospitalSnapshot();
  const staff =
    snap.staffAccounts.find((s) => s.id === session.staffId) ||
    INITIAL_STAFF_ACCOUNTS.find((s) => s.id === session.staffId);
  return NextResponse.json({
    authenticated: true,
    session,
    staff: staff || null,
    demoLoginEnabled: process.env.ADMIN_DISABLE_DEMO_LOGIN !== "true",
    tursoConnected: isTursoCloudConnected(),
    r2Connected: isR2Configured(),
  });
}

export async function POST(request: Request) {
  try {
    const ip = extractClientIp(request);
    const body = (await request.json()) as {
      mode?: "credentials" | "role_preview";
      email?: string;
      password?: string;
      role?: AdminRole;
    };

    const isCredLogin = body.mode !== "role_preview";
    const rlKey = `admin_auth:${ip}:${(body.email || "").toLowerCase().trim()}`;

    if (isCredLogin) {
      const rl = await checkRateLimit(rlKey, 5);
      if (!rl.allowed) {
        return NextResponse.json(
          {
            authenticated: false,
            error: "rate_limited",
            retryAfterSec: rl.retryAfterSec,
          },
          { status: 429 }
        );
      }
    }

    let staff = null;
    if (body.mode === "role_preview" && body.role) {
      staff = findStaffByRoleForPreview(body.role);
    } else {
      const result = await authenticateStaffCredentialsAsync(
        body.email || "",
        body.password || ""
      );
      if (result.lockedUntil) {
        return NextResponse.json(
          {
            authenticated: false,
            error: "account_locked",
            lockedUntil: result.lockedUntil,
          },
          { status: 429 }
        );
      }
      staff = result.staff;
    }

    if (!staff) {
      if (isCredLogin) {
        await recordRateLimitFailure(rlKey, 15);
      }
      return NextResponse.json(
        { authenticated: false, error: "invalid_credentials" },
        { status: 401 }
      );
    }

    if (isCredLogin) {
      await clearRateLimit(rlKey);
    }

    const token = signAdminSession(staff);
    const snap = await loadHospitalSnapshot();
    appendAudit(snap, {
      actorName: staff.nameFr,
      actorRole: staff.role,
      actionFr: "Connexion sécurisée au panneau LBF Command",
      actionAr: "تسجيل دخول آمن إلى لوحة قيادة LBF",
      target: staff.email,
      severity: staff.role === "superadmin" ? "sensitive" : "info",
    });
    await saveHospitalSnapshot(snap, "global_v");

    const res = NextResponse.json({
      authenticated: true,
      staff,
      tursoConnected: isTursoCloudConnected(),
      r2Connected: isR2Configured(),
    });

    res.cookies.set(ADMIN_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 12 * 60 * 60,
    });
    return res;
  } catch {
    return NextResponse.json(
      { authenticated: false, error: "server_error" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json()) as { newPassword?: string };
    const nextPwd = (body.newPassword || "").trim();
    if (nextPwd.length < 8) {
      return NextResponse.json({ error: "password_too_short" }, { status: 400 });
    }
    await updateStaffPassword(session.staffId, nextPwd);
    const snap = await loadHospitalSnapshot();
    appendAudit(snap, {
      actorName: session.nameFr,
      actorRole: session.role,
      actionFr: "Mise à jour du mot de passe chiffré (scrypt)",
      actionAr: "تحديث كلمة المرور المشفّرة (scrypt)",
      target: session.email,
      severity: "critical",
    });
    await saveHospitalSnapshot(snap, "global_v");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
