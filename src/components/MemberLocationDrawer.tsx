import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import {
  X,
  MapPin,
  Clock,
  Navigation,
  MessageCircle,
  Phone,
  Video,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { Language, MemberProfile } from '../types';
import { formatLastSeen, t } from '../lib/i18n';
import { buildGoogleMapsUrl } from '../lib/geo';
import { getInitials, getPalette } from '../lib/avatars';
import { Avatar } from './Avatar';

interface MemberLocationDrawerProps {
  member: MemberProfile;
  lang: Language;
  onClose: () => void;
  onMessage?: (member: MemberProfile) => void;
  onVoiceCall?: (member: MemberProfile) => void;
  onVideoCall?: (member: MemberProfile) => void;
  onRefreshMyLocation?: () => void;
  refreshingLocation?: boolean;
}

export const MemberLocationDrawer: React.FC<MemberLocationDrawerProps> = ({
  member,
  lang,
  onClose,
  onMessage,
  onVoiceCall,
  onVideoCall,
  onRefreshMyLocation,
  refreshingLocation = false,
}) => {
  const tr = t(lang);
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  const loc = member.location;

  useEffect(() => {
    if (!mapElRef.current || !loc) return;
    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const map = L.map(mapElRef.current, {
      center: [loc.lat, loc.lng],
      zoom: 14,
      zoomControl: true,
      attributionControl: false,
    });
    mapRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map);

    if (loc.accuracy && loc.accuracy < 5000) {
      L.circle([loc.lat, loc.lng], {
        radius: Math.max(loc.accuracy, 25),
        color: getPalette(member.avatarColor).hex,
        fillColor: getPalette(member.avatarColor).hex,
        fillOpacity: 0.16,
        weight: 1.5,
      }).addTo(map);
    }

    const palette = getPalette(member.avatarColor);
    const labelContent = member.avatarEmoji || getInitials(member.name);
    const icon = L.divIcon({
      className: 'umuryango-pin',
      html: `
        <div style="position:relative;display:flex;align-items:center;justify-content:center;width:44px;height:44px;">
          <span style="position:absolute;inset:0;border-radius:9999px;background:${palette.hex};opacity:0.35;animation:pulse-ring 1.8s infinite;"></span>
          <div style="position:relative;width:38px;height:38px;border-radius:9999px;background:linear-gradient(135deg,${palette.hex},${palette.hexEnd});border:3px solid white;box-shadow:0 6px 18px rgba(0,0,0,0.28);display:flex;align-items:center;justify-content:center;color:white;font-weight:800;font-size:14px;">
            ${labelContent}
          </div>
        </div>
      `,
      iconSize: [44, 44],
      iconAnchor: [22, 22],
    });

    L.marker([loc.lat, loc.lng], { icon }).addTo(map);

    // Ensure tiles render cleanly inside animated drawer
    setTimeout(() => map.invalidateSize(), 180);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [loc?.lat, loc?.lng, loc?.accuracy, member.avatarColor, member.avatarEmoji, member.name]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-[2rem] sm:rounded-[2rem] shadow-drawer overflow-hidden animate-slide-up max-h-[92dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        {/* Member header */}
        <div className="px-5 pt-3 pb-4 flex items-center gap-3.5 border-b border-slate-100 dark:border-slate-800">
          <Avatar
            name={member.name}
            color={member.avatarColor}
            emoji={member.avatarEmoji}
            size="lg"
            online={member.online}
            showStatus
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-lg text-slate-900 dark:text-white truncate">
                {member.name}
              </h2>
              {member.isCurrentUser && (
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300">
                  {tr.you}
                </span>
              )}
              {member.isDemo && (
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300">
                  {tr.demoBadge}
                </span>
              )}
            </div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  member.online ? 'bg-emerald-500' : 'bg-slate-400'
                }`}
              />
              {member.online ? tr.online : tr.offline}
              {member.roleLabel ? ` · ${member.roleLabel}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto custom-scroll p-5 space-y-4 pb-safe">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              {tr.safetyLocationTitle}
            </h3>
            {loc?.accuracy ? (
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-full">
                {tr.accuracyLabel(loc.accuracy)}
              </span>
            ) : null}
          </div>

          {loc ? (
            <>
              {/* Mini interactive Leaflet map */}
              <div className="relative h-56 w-full rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-inner bg-slate-100 dark:bg-slate-800">
                <div ref={mapElRef} className="w-full h-full" />
              </div>

              {/* Exact timestamp + place info */}
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 p-4 space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-slate-900 dark:text-white">
                      {loc.placeLabel}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                      {tr.coordinatesLabel}: {loc.lat.toFixed(5)}, {loc.lng.toFixed(5)}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-700">
                  <Clock className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    <span className="font-semibold">{tr.lastSeenAt}:</span>{' '}
                    <span className="font-bold text-slate-900 dark:text-white">
                      {formatLastSeen(loc.updatedAt, lang)}
                    </span>
                  </div>
                </div>
              </div>

              {/* One-tap Open in Google Maps */}
              <a
                href={buildGoogleMapsUrl(loc.lat, loc.lng)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition"
              >
                <Navigation className="w-4 h-4" />
                {tr.openInGoogleMaps}
              </a>
            </>
          ) : (
            <div className="rounded-3xl bg-slate-50 dark:bg-slate-800/60 border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-2">
              <MapPin className="w-9 h-9 mx-auto text-slate-400" />
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                {tr.noLocationYet}
              </p>
            </div>
          )}

          {/* Action buttons */}
          {member.isCurrentUser ? (
            onRefreshMyLocation && (
              <button
                type="button"
                onClick={onRefreshMyLocation}
                disabled={refreshingLocation}
                className="w-full py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-semibold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
              >
                <RefreshCw className={`w-4 h-4 ${refreshingLocation ? 'animate-spin' : ''}`} />
                {refreshingLocation ? tr.updatingLocation : tr.refreshLocation}
              </button>
            )
          ) : (
            <div className="grid grid-cols-3 gap-2.5 pt-1">
              {onMessage && (
                <button
                  type="button"
                  onClick={() => {
                    onMessage(member);
                    onClose();
                  }}
                  className="py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-white font-semibold text-xs flex flex-col items-center gap-1 transition"
                >
                  <MessageCircle className="w-5 h-5 text-emerald-500" />
                  {tr.sendMessage}
                </button>
              )}
              {onVoiceCall && (
                <button
                  type="button"
                  onClick={() => {
                    onVoiceCall(member);
                    onClose();
                  }}
                  className="py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-white font-semibold text-xs flex flex-col items-center gap-1 transition"
                >
                  <Phone className="w-5 h-5 text-sky-500" />
                  {tr.voiceCall}
                </button>
              )}
              {onVideoCall && (
                <button
                  type="button"
                  onClick={() => {
                    onVideoCall(member);
                    onClose();
                  }}
                  className="py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-white font-semibold text-xs flex flex-col items-center gap-1 transition"
                >
                  <Video className="w-5 h-5 text-violet-500" />
                  {tr.videoCall}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
