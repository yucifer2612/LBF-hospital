"use client";

import React, { useEffect, useRef } from "react";
import { Plus, Minus, Crosshair } from "lucide-react";
import "leaflet/dist/leaflet.css";
import type * as LeafletNS from "leaflet";

export type LuxuryMapStyle = "luxury" | "satellite" | "standard";

// Exact verified rooftop GPS coordinates of LBF Private Hospital — Ilot n° 264, Lot n° 10, Tipaza 42000
export const LBF_COORDS: [number, number] = [36.5879103, 2.436611];

interface TileStackConfig {
  baseUrl: string;
  overlayUrl?: string;
  attribution: string;
  maxNativeZoom: number;
}

const TILE_LAYERS: Record<LuxuryMapStyle, TileStackConfig> = {
  luxury: {
    baseUrl:
      "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
    overlayUrl:
      "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}",
    attribution: "&copy; Esri",
    maxNativeZoom: 16,
  },
  satellite: {
    baseUrl:
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    overlayUrl:
      "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
    attribution: "&copy; Esri World Imagery",
    maxNativeZoom: 18,
  },
  standard: {
    baseUrl:
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
    attribution: "&copy; Esri",
    maxNativeZoom: 17,
  },
};

function buildLbfPinHtml(): string {
  return `
    <div class="lbf-map-pin-wrap" aria-label="LBF Private Hospital Tipaza">
      <span class="lbf-map-pin-ripple"></span>
      <div class="lbf-map-pin-badge">
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" width="18" height="18" aria-hidden="true">
          <path d="M8 10C8 8.9 8.9 8 10 8H24C25.1 8 26 8.9 26 10V36H45C46.1 36 47 36.9 47 38V50C47 51.1 46.1 52 45 52H10C8.9 52 8 51.1 8 50V10Z" fill="#F8F7F4"/>
          <path d="M8 60C8 58.9 8.9 58 10 58H24C25.1 58 26 58.9 26 60V74H31V60C31 58.9 31.9 58 33 58H45C46.1 58 47 58.9 47 60V74H58C59.1 74 60 74.9 60 76V90C60 91.1 59.1 92 58 92H10C8.9 92 8 91.1 8 90V60Z" fill="#F8F7F4"/>
          <path d="M33 10C33 8.9 33.9 8 35 8H68C81.5 8 91 16.5 91 29C91 36.8 87.2 43.2 81 46.6C88.5 50.4 93 57.6 93 66.8C93 81.2 82.2 92 67.5 92H68C66.9 92 66 91.1 66 90V76C66 74.9 66.9 74 68 74H68.5C73.8 74 77.5 70.6 77.5 65.5C77.5 60.4 73.8 57 68.5 57H54C52.9 57 52 56.1 52 55V38C52 36.9 52.9 36 54 36H67C71.8 36 75 33.2 75 29C75 24.8 71.8 22 67 22H35C33.9 22 33 21.1 33 20V10Z" fill="#DDD0C3"/>
        </svg>
      </div>
      <span class="lbf-map-pin-tip"></span>
      <span class="lbf-map-pin-dot"></span>
    </div>
  `;
}

interface LbfLuxuryMapProps {
  mapStyle: LuxuryMapStyle;
  lang: "fr" | "ar";
}

export function LbfLuxuryMap({ mapStyle, lang }: LbfLuxuryMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletNS.Map | null>(null);
  const activeLayersRef = useRef<LeafletNS.TileLayer[]>([]);
  const leafletRef = useRef<typeof LeafletNS | null>(null);

  const applyTileStack = (
    L: typeof LeafletNS,
    map: LeafletNS.Map,
    style: LuxuryMapStyle
  ) => {
    for (const old of activeLayersRef.current) {
      map.removeLayer(old);
    }
    const cfg = TILE_LAYERS[style];
    const nextLayers: LeafletNS.TileLayer[] = [];

    const base = L.tileLayer(cfg.baseUrl, {
      attribution: cfg.attribution,
      maxZoom: 18,
      maxNativeZoom: cfg.maxNativeZoom,
    }).addTo(map);
    nextLayers.push(base);

    if (cfg.overlayUrl) {
      const overlay = L.tileLayer(cfg.overlayUrl, {
        maxZoom: 18,
        maxNativeZoom: cfg.maxNativeZoom,
        opacity: style === "satellite" ? 0.9 : 0.85,
      }).addTo(map);
      nextLayers.push(overlay);
    }

    activeLayersRef.current = nextLayers;
  };

  // Initialize Leaflet interactively on client only
  useEffect(() => {
    let cancelled = false;
    const container = containerRef.current;
    if (!container || mapRef.current) return;

    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !containerRef.current) return;
      leafletRef.current = L;

      const map = L.map(containerRef.current, {
        center: LBF_COORDS,
        zoom: 15,
        maxZoom: 18,
        minZoom: 10,
        zoomControl: false,
        scrollWheelZoom: false,
        attributionControl: true,
      });

      map.attributionControl?.setPrefix(false);

      applyTileStack(L, map, mapStyle);

      const pinIcon = L.divIcon({
        className: "lbf-leaflet-div-icon",
        html: buildLbfPinHtml(),
        iconSize: [40, 50],
        iconAnchor: [20, 48],
      });

      const marker = L.marker(LBF_COORDS, {
        icon: pinIcon,
        title: "LBF Private Hospital — Tipaza",
        keyboard: true,
      }).addTo(map);

      marker.on("click", () => {
        map.flyTo(LBF_COORDS, 16, { duration: 0.7 });
      });

      // Slight vertical offset so pin sits elegantly above the bottom glass card
      map.panBy([0, 36], { animate: false });

      mapRef.current = map;
    })();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        activeLayersRef.current = [];
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Swap tile stack smoothly when switching Plan Luxe | Satellite | Standard
  useEffect(() => {
    const map = mapRef.current;
    const L = leafletRef.current;
    if (!map || !L) return;
    applyTileStack(L, map, mapStyle);
  }, [mapStyle]);

  const handleZoomIn = () => mapRef.current?.zoomIn();
  const handleZoomOut = () => mapRef.current?.zoomOut();
  const handleRecenter = () => {
    const map = mapRef.current;
    if (!map) return;
    map.flyTo(LBF_COORDS, 15, { duration: 0.65 });
  };

  const tileToneClass =
    mapStyle === "luxury"
      ? "lbf-map-tone-luxury"
      : mapStyle === "satellite"
      ? "lbf-map-tone-satellite"
      : "";

  return (
    <div className={`absolute inset-0 ${tileToneClass}`}>
      <div
        ref={containerRef}
        className="w-full h-full z-0"
        aria-label="Carte interactive LBF Private Hospital Tipaza"
      />

      {/* Architectural Glass Zoom & Recenter Capsule */}
      <div className="absolute top-3.5 end-3.5 z-[400] flex flex-col gap-1.5">
        <div className="rounded-2xl bg-anthracite/88 backdrop-blur-xl border border-white/14 shadow-[0_10px_28px_rgba(0,0,0,0.28)] overflow-hidden flex flex-col divide-y divide-white/12">
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label={lang === "ar" ? "تكبير الخريطة" : "Zoomer"}
            className="w-9 h-9 flex items-center justify-center text-ivory hover:bg-white/12 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={1.6} />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label={lang === "ar" ? "تصغير الخريطة" : "Dézoomer"}
            className="w-9 h-9 flex items-center justify-center text-ivory hover:bg-white/12 transition-colors cursor-pointer"
          >
            <Minus className="w-4 h-4" strokeWidth={1.6} />
          </button>
        </div>

        <button
          type="button"
          onClick={handleRecenter}
          aria-label={
            lang === "ar" ? "العودة إلى موقع LBF" : "Recentrer sur LBF"
          }
          title={lang === "ar" ? "العودة إلى موقع LBF" : "Recentrer sur LBF"}
          className="w-9 h-9 rounded-2xl bg-anthracite/88 hover:bg-wood backdrop-blur-xl border border-white/14 text-champagne hover:text-white shadow-[0_10px_28px_rgba(0,0,0,0.28)] flex items-center justify-center transition-colors cursor-pointer"
        >
          <Crosshair className="w-4 h-4" strokeWidth={1.6} />
        </button>
      </div>
    </div>
  );
}
