import { FamilyHubPreset } from '../types';

export interface AvatarPalette {
  id: string;
  label: string;
  bg: string; // tailwind classes
  hex: string; // used for Leaflet map pins
  hexEnd: string;
}

export const AVATAR_PALETTES: AvatarPalette[] = [
  { id: 'emerald', label: 'Emerald', bg: 'from-emerald-500 to-teal-600', hex: '#10b981', hexEnd: '#0d9488' },
  { id: 'ocean', label: 'Ocean', bg: 'from-sky-500 to-blue-600', hex: '#0ea5e9', hexEnd: '#2563eb' },
  { id: 'sunset', label: 'Sunset', bg: 'from-orange-500 to-rose-500', hex: '#f97316', hexEnd: '#f43f5e' },
  { id: 'royal', label: 'Royal', bg: 'from-indigo-500 to-purple-600', hex: '#6366f1', hexEnd: '#9333ea' },
  { id: 'amber', label: 'Amber', bg: 'from-amber-400 to-orange-500', hex: '#f59e0b', hexEnd: '#f97316' },
  { id: 'berry', label: 'Berry', bg: 'from-pink-500 to-fuchsia-600', hex: '#ec4899', hexEnd: '#c026d3' },
  { id: 'forest', label: 'Forest', bg: 'from-green-600 to-emerald-800', hex: '#16a34a', hexEnd: '#065f46' },
  { id: 'crimson', label: 'Crimson', bg: 'from-red-500 to-rose-700', hex: '#ef4444', hexEnd: '#be123c' },
  { id: 'slate', label: 'Midnight', bg: 'from-slate-600 to-slate-800', hex: '#475569', hexEnd: '#1e293b' },
  { id: 'cyan', label: 'Lagoon', bg: 'from-cyan-400 to-teal-500', hex: '#22d3ee', hexEnd: '#14b8a6' },
  { id: 'violet', label: 'Lavender', bg: 'from-violet-500 to-indigo-600', hex: '#8b5cf6', hexEnd: '#4f46e5' },
  { id: 'gold', label: 'Gold', bg: 'from-yellow-500 to-amber-600', hex: '#eab308', hexEnd: '#d97706' },
];

export const AVATAR_EMOJIS = ['', '👨', '👩', '👴', '👵', '👦', '👧', '❤️', '🏠', '🌍', '⭐', '🙏'];

export const QUICK_REACTIONS = ['❤️', '👍', '😂', '🙏', '🎉', '😢'];

export const FAMILY_HUBS: FamilyHubPreset[] = [
  { id: 'gasabo', labelRw: 'Gasabo, Kigali', labelEn: 'Gasabo, Kigali', lat: -1.9167, lng: 30.1045 },
  { id: 'nyarugenge', labelRw: 'Nyarugenge, Kigali', labelEn: 'Nyarugenge, Kigali', lat: -1.9536, lng: 30.0606 },
  { id: 'kanombe', labelRw: 'Kanombe, Kicukiro', labelEn: 'Kanombe, Kicukiro', lat: -1.9686, lng: 30.1394 },
  { id: 'ruhango', labelRw: 'Ruhango, Amajyepfo', labelEn: 'Ruhango, Southern Province', lat: -2.2308, lng: 29.7764 },
  { id: 'texas', labelRw: 'Texas, USA', labelEn: 'Texas, USA', lat: 30.2672, lng: -97.7431 },
];

export function getPalette(id?: string): AvatarPalette {
  return AVATAR_PALETTES.find((p) => p.id === id) || AVATAR_PALETTES[0];
}

export function getInitials(name: string): string {
  const clean = name.trim();
  if (!clean) return '?';
  const parts = clean.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
