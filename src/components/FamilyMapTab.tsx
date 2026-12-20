import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Maximize2, MapPin, ShieldCheck, RefreshCw } from 'lucide-react';
import { Language, MemberProfile } from '../types';
import { formatLastSeen, t } from '../lib/i18n';
import { getInitials, getPalette } from '../lib/avatars';
import { Avatar } from './Avatar';

interface FamilyMapTabProps {
  members: MemberProfile[];
  lang: Language;
  locationActive: boolean;
  onSelectMember: (member: MemberProfile) => void;
  onRefreshMyLocation: () => void;
  refreshingLocation: boolean;
}

export const FamilyMapTab: React.FC<FamilyMapTabProps> = ({
  members,
  lang,
  locationActive,
  onSelectMember,
  onRefreshMyLocation,
  refreshingLocation,
}) => {
  const tr = t(lang);
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const [focusedUid, setFocusedUid] = useState<string | null>(null);

  const membersWithLoc = members.filter((m) => m.location !== null);

  useEffect(() => {
    if (!mapElRef.current || mapRef.current) return;

    const map = L.map(mapElRef.current, {
      center: [-1.9536, 30.0606], // Kigali default
      zoom: 9,
      zoomControl: false,
      attributionControl: false,
    });
    L.control.zoom({ position: 'topright' }).addTo(map);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;
    markersLayerRef.current = L.layerGroup().addTo(map);
    setTimeout(() => map.invalidateSize(), 200);

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    const bounds: L.LatLngExpression[] = [];

    membersWithLoc.forEach((m) => {
      const loc = m.location!;
      bounds.push([loc.lat, loc.lng]);
      const palette = getPalette(m.avatarColor);
      const label = m.avatarEmoji || getInitials(m.name);

      const icon = L.divIcon({
        className: 'umuryango-pin',
        html: `
          <div style="display:flex;flex-direction:column;align-items:center;transform:translateY(-8px);">
            <div style="position:relative;width:40px;height:40px;border-radius:9999px;background:linear-gradient(135deg,${palette.hex},${palette.hexEnd});border:3px solid white;box-shadow:0 6px 16px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;color:white;font-weight:800;font-size:13px;">
              ${label}
              <span style="position:absolute;bottom:-1px;right:-1px;width:11px;height:11px;border-radius:9999px;border:2px solid white;background:${m.online ? '#10b981' : '#94a3b8'};"></span>
            </div>
            <div style="margin-top:2px;background:rgba(15,23,42,0.86);color:white;font-size:10px;font-weight:700;padding:1px 6px;border-radius:9999px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.2);">
              ${m.name.split(' ')[0]}
            </div>
          </div>
        `,
        iconSize: [70, 56],
        iconAnchor: [35, 36],
      });

      const marker = L.marker([loc.lat, loc.lng], { icon });
      marker.on('click', () => {
        setFocusedUid(m.uid);
        onSelectMember(m);
      });
      marker.addTo(layer);
    });

    if (bounds.length === 1) {
      map.setView(bounds[0], 13, { animate: true });
    } else if (bounds.length > 1 && !focusedUid) {
      map.fitBounds(L.latLngBounds(bounds), { padding: [55, 55], maxZoom: 14 });
    }
  }, [members, membersWithLoc.length]);

  const fitAll = () => {
    const map = mapRef.current;
    if (!map || membersWithLoc.length === 0) return;
    setFocusedUid(null);
    const bounds = membersWithLoc.map((m) => [m.location!.lat, m.location!.lng] as L.LatLngExpression);
    if (bounds.length === 1) {
      map.flyTo(bounds[0], 14, { duration: 0.7 });
    } else {
      map.flyToBounds(L.latLngBounds(bounds), { padding: [55, 55], maxZoom: 14, duration: 0.7 });
    }
  };

  const jumpToRwanda = () => {
    setFocusedUid('hub_rw');
    mapRef.current?.flyTo([-2.02, 29.96], 10, { duration: 0.8 });
  };

  const jumpToTexas = () => {
    const tx = membersWithLoc.find((m) => m.location!.lng < -80);
    setFocusedUid('hub_tx');
    if (tx) {
      mapRef.current?.flyTo([tx.location!.lat, tx.location!.lng], 11, { duration: 0.8 });
    } else {
      mapRef.current?.flyTo([30.2672, -97.7431], 9, { duration: 0.8 });
    }
  };

  const focusMember = (m: MemberProfile) => {
    setFocusedUid(m.uid);
    if (m.location && mapRef.current) {
      mapRef.current.flyTo([m.location.lat, m.location.lng], 14, { duration: 0.7 });
    }
    onSelectMember(m);
  };

  return (
    <div className="relative h-full w-full flex flex-col bg-slate-100 dark:bg-slate-950">
      {/* Top Overlay Header */}
      <div className="absolute top-0 inset-x-0 z-[400] p-3 pointer-events-none safe-top">
        <div className="flex flex-wrap items-center justify-between gap-2 pointer-events-auto">
          <div className="bg-white/92 dark:bg-slate-900/92 backdrop-blur-lg rounded-2xl px-3.5 py-2 shadow-lg border border-white/60 dark:border-slate-800">
            <h1 className="font-extrabold text-sm text-slate-900 dark:text-white leading-tight">
              {tr.familyMapTitle}
            </h1>
            <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              {tr.sharedLocations(membersWithLoc.length, Math.max(members.length, 8))}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onRefreshMyLocation}
              disabled={refreshingLocation}
              className="p-2.5 rounded-2xl bg-white/92 dark:bg-slate-900/92 backdrop-blur-lg shadow-lg border border-white/60 dark:border-slate-800 text-emerald-600 dark:text-emerald-400 hover:bg-white dark:hover:bg-slate-800 transition"
              title={tr.refreshLocation}
            >
              <RefreshCw className={`w-4 h-4 ${refreshingLocation ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={fitAll}
              className="px-3 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-lg flex items-center gap-1.5 transition"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              {tr.fitAll}
            </button>
          </div>
        </div>

        {/* Quick-jump region pills */}
        <div className="flex items-center gap-1.5 mt-2 pointer-events-auto">
          <button
            type="button"
            onClick={jumpToRwanda}
            className="px-3 py-1 rounded-full bg-white/92 dark:bg-slate-900/92 backdrop-blur-md text-[11px] font-bold text-slate-700 dark:text-slate-200 shadow border border-white/60 dark:border-slate-800"
          >
            🇷🇼 {tr.rwandaHub}
          </button>
          <button
            type="button"
            onClick={jumpToTexas}
            className="px-3 py-1 rounded-full bg-white/92 dark:bg-slate-900/92 backdrop-blur-md text-[11px] font-bold text-slate-700 dark:text-slate-200 shadow border border-white/60 dark:border-slate-800"
          >
            🇺🇸 {tr.texasHub}
          </button>
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-md shadow ${
              locationActive
                ? 'bg-emerald-500/90 text-white'
                : 'bg-amber-500/90 text-white'
            }`}
          >
            {locationActive ? tr.autoLocationActive : tr.autoLocationOff}
          </span>
        </div>
      </div>

      {/* Full Leaflet Map */}
      <div ref={mapElRef} className="flex-1 w-full h-full" />

      {/* Bottom horizontal carousel of family members */}
      <div className="absolute bottom-0 inset-x-0 z-[400] p-3 pointer-events-none">
        <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1 pointer-events-auto snap-x snap-mandatory">
          {members.map((m) => (
            <button
              key={m.uid}
              type="button"
              onClick={() => focusMember(m)}
              className={`snap-start shrink-0 w-[210px] text-left rounded-2xl p-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg shadow-xl border transition flex items-center gap-2.5 ${
                focusedUid === m.uid
                  ? 'border-emerald-500 ring-2 ring-emerald-500/30'
                  : 'border-white/70 dark:border-slate-800 hover:border-emerald-300'
              }`}
            >
              <Avatar
                name={m.name}
                color={m.avatarColor}
                emoji={m.avatarEmoji}
                size="sm"
                online={m.online}
                showStatus
              />
              <div className="min-w-0 flex-1">
                <div className="font-bold text-xs text-slate-900 dark:text-white truncate">
                  {m.name}
                </div>
                {m.location ? (
                  <>
                    <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium truncate flex items-center gap-0.5 mt-0.5">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate">{m.location.placeLabel}</span>
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {formatLastSeen(m.location.updatedAt, lang)}
                    </div>
                  </>
                ) : (
                  <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                    {tr.noLocationYet}
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
