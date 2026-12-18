"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Polyline,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import { Maximize2, Play, Pause, RotateCcw } from "lucide-react";
import "leaflet/dist/leaflet.css";

export interface MapLocation {
  id: string;
  location_name: string;
  latitude: number | null;
  longitude: number | null;
  sequence_order: number;
  description: string | null;
  is_start: boolean;
  is_finish: boolean;
  is_verified: boolean;
}

interface Props {
  locations: MapLocation[];
  path: [number, number][];
  distanceMeters: number | null;
  isVerified: boolean;
}

function pointAt(path: [number, number][], t: number): [number, number] {
  if (path.length === 0) return [23.2324, 87.0762];
  if (path.length === 1) return path[0];
  const total = path.length - 1;
  const idx = Math.min(Math.floor(t * total), total - 1);
  const frac = t * total - idx;
  const [lat1, lng1] = path[idx];
  const [lat2, lng2] = path[idx + 1];
  return [lat1 + (lat2 - lat1) * frac, lng1 + (lng2 - lng1) * frac];
}

function arrowIcon(angle: number) {
  return L.divIcon({
    className: "",
    html: `<div style="transform:rotate(${angle}deg);color:#E31E24;font-size:15px;line-height:1;text-shadow:0 0 3px #fff">➤</div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });
}

const startIcon = L.divIcon({
  className: "",
  html: `<div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9999px;background:#62C52B;color:#fff;font-weight:700;font-size:12px;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.35)">S</div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});

const finishIcon = L.divIcon({
  className: "",
  html: `<div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9999px;background:#E31E24;color:#fff;font-weight:700;font-size:12px;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.35)">F</div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});

const waypointIcon = L.divIcon({
  className: "",
  html: `<div style="width:14px;height:14px;border-radius:9999px;background:#182EAB;border:3px solid #fff;box-shadow:0 1px 6px rgba(0,0,0,.35)"></div>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

function runnerIcon() {
  return L.divIcon({
    className: "",
    html: `<div style="display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:9999px;background:#ffffff;border:3px solid #E31E24;box-shadow:0 2px 10px rgba(0,0,0,.35);font-size:17px">🏃</div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  });
}

function ArrowMarkers({ path }: { path: [number, number][] }) {
  const arrows = useMemo(() => {
    const out: { pos: [number, number]; angle: number }[] = [];
    const step = Math.max(8, Math.floor(path.length / 24));
    for (let i = step; i < path.length - 1; i += step) {
      const [lat1, lng1] = path[i - 1];
      const [lat2, lng2] = path[i];
      const angle = (Math.atan2(lng2 - lng1, lat2 - lat1) * 180) / Math.PI;
      out.push({ pos: path[i], angle });
    }
    return out;
  }, [path]);
  return (
    <>
      {arrows.map((a, i) => (
        <Marker key={i} position={a.pos} icon={arrowIcon(a.angle)} interactive={false} />
      ))}
    </>
  );
}

function FitBounds({ path }: { path: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (path.length > 1) {
      map.fitBounds(L.latLngBounds(path), { padding: [28, 28] });
    }
  }, [map, path]);
  return null;
}

export default function MarathonMap({ locations, path, distanceMeters, isVerified }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing || path.length < 2) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setProgress((p) => (p + dt / 30) % 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, path.length]);

  const runnerPos = useMemo(
    () => (path.length > 1 ? pointAt(path, progress) : null),
    [path, progress]
  );

  const numbered = locations.filter(
    (l) => l.latitude !== null && l.longitude !== null && !l.is_start && !l.is_finish
  );

  if (path.length < 2) {
    return (
      <div className="flex h-[420px] items-center justify-center rounded-2xl border border-brand-navy/10 bg-white text-sm text-brand-navy/60">
        Route geometry will appear here once the admin publishes it.
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative overflow-hidden rounded-2xl border border-brand-navy/10 bg-white shadow-sm">
      <MapContainer
        center={path[Math.floor(path.length / 2)]}
        zoom={13}
        scrollWheelZoom
        style={{ height: 460, width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds path={path} />
        <Polyline positions={path} pathOptions={{ color: "#182EAB", weight: 5, opacity: 0.85 }} />
        <Polyline
          positions={path.slice(0, Math.max(2, Math.floor(path.length * progress)))}
          pathOptions={{ color: "#E31E24", weight: 5, opacity: 0.95 }}
        />
        <ArrowMarkers path={path} />
        {locations
          .filter((l) => l.is_start && l.latitude !== null && l.longitude !== null)
          .map((l) => (
            <Marker key={l.id} position={[l.latitude!, l.longitude!]} icon={startIcon}>
              <Popup><strong>{l.location_name}</strong><br />Start</Popup>
            </Marker>
          ))}
        {locations
          .filter((l) => l.is_finish && l.latitude !== null && l.longitude !== null)
          .map((l) => (
            <Marker key={l.id} position={[l.latitude!, l.longitude!]} icon={finishIcon}>
              <Popup><strong>{l.location_name}</strong><br />Finish</Popup>
            </Marker>
          ))}
        {numbered.map((l) => (
          <Marker key={l.id} position={[l.latitude!, l.longitude!]} icon={waypointIcon}>
            <Popup>
              <strong>
                {l.sequence_order}. {l.location_name}
              </strong>
              {l.description ? <><br />{l.description}</> : null}
              {!l.is_verified ? <><br /><em>Approximate location — provisional</em></> : null}
            </Popup>
          </Marker>
        ))}
        {runnerPos && <Marker position={runnerPos} icon={runnerIcon()} />}
      </MapContainer>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-brand-navy/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPlaying((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand-red text-white shadow hover:bg-brand-red/90"
            aria-label={playing ? "Pause route animation" : "Play route animation"}
          >
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button
            onClick={() => setProgress(0)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand-navy/10 text-brand-navy hover:bg-brand-navy/20"
            aria-label="Restart route animation"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <span className="ml-1 text-xs font-medium text-brand-navy/60">
            Route progress {Math.round(progress * 100)}%
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold">
            Distance:{" "}
            <span className="text-brand-blue">
              {distanceMeters ? `${(distanceMeters / 1000).toFixed(1)} km` : "—"}
              {!isVerified && <span className="ml-1 font-normal text-brand-navy/50">(provisional)</span>}
            </span>
          </span>
          <button
            onClick={() => {
              const el = containerRef.current;
              if (!el) return;
              if (document.fullscreenElement) document.exitFullscreen();
              else el.requestFullscreen();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-blue px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-blue/90"
          >
            <Maximize2 className="h-3.5 w-3.5" /> Fullscreen
          </button>
        </div>
      </div>
    </div>
  );
}
