import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  authenticateStaffCredentials,
  findStaffByRoleForPreview,
  getServerAdminSession,
  signAdminSession,
} from "@/lib/adminAuth";
import {
  appendAudit,
  isTursoCloudConnected,
  loadHospitalSnapshot,
  saveHospitalSnapshot,
} from "@/lib/adminStore";
import {
  INITIAL_STAFF_ACCOUNTS,
  type AdminRole,
} from "@/lib/adminTypes";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerAdminSession();
  if (!session) {
    return NextResponse.json({
      authenticated: false,
      demoLoginEnabled: process.env.ADMIN_DISABLE_DEMO_LOGIN !== "true",
      tursoConnected: isTursoCloudConnected(),
    });
  }
  const staff = INITIAL_STAFF_ACCOUNTS.find((s) => s.id === session.staffId);
  return NextResponse.json({
    authenticated: true,
    session,
    staff: staff || null,
    demoLoginEnabled: process.env.ADMIN_DISABLE_DEMO_LOGIN !== "true",
    tursoConnected: isTursoCloudConnected(),
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      mode?: "credentials" | "role_preview";
      email?: string;
      password?: string;
      role?: AdminRole;
    };

    const staff =
      body.mode === "role_preview" && body.role
        ? findStaffByRoleForPreview(body.role)
        : authenticateStaffCredentials(body.email || "", body.password || "");

    if (!staff) {
      return NextResponse.json(
        {
          authenticated: false,
          error: "invalid_credentials",
        },
        { status: 401 }
      );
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
    await saveHospitalSnapshot(snap);

    const res = NextResponse.json({
      authenticated: true,
      staff,
      tursoConnected: isTursoCloudConnected(),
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
