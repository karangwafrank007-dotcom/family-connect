import React, { useState } from 'react';
import {
  Globe,
  Moon,
  Sun,
  MapPin,
  ShieldCheck,
  Shield,
  RefreshCw,
  LogOut,
  Download,
  Smartphone,
  Check,
  FlaskConical,
  Layers,
  Link2,
} from 'lucide-react';
import { Language, SavedSpace, ThemeMode } from '../types';
import { LANGUAGES, t } from '../lib/i18n';
import { AVATAR_PALETTES, FAMILY_HUBS } from '../lib/avatars';
import { buildMagicInviteLink } from '../lib/crypto';
import { Avatar } from './Avatar';

interface SettingsTabProps {
  space: SavedSpace;
  lang: Language;
  theme: ThemeMode;
  spacesCount: number;
  isAdmin: boolean;
  pendingCount: number;
  locationStatus: 'granted' | 'denied' | 'pending';
  refreshingLocation: boolean;
  canInstallPwa: boolean;
  onInstallPwa: () => void;
  onLanguageChange: (lang: Language) => void;
  onThemeChange: (theme: ThemeMode) => void;
  onUpdateProfile: (patch: { name: string; avatarColor: string; roleLabel: string }) => Promise<void> | void;
  onRefreshLocation: () => void;
  onOpenSwitcher: () => void;
  onOpenAdmin: () => void;
  onToggleDemo: () => void;
  onLeaveSpace: () => void;
  onSignOutAll: () => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  space,
  lang,
  theme,
  spacesCount,
  isAdmin,
  pendingCount,
  locationStatus,
  refreshingLocation,
  canInstallPwa,
  onInstallPwa,
  onLanguageChange,
  onThemeChange,
  onUpdateProfile,
  onRefreshLocation,
  onOpenSwitcher,
  onOpenAdmin,
  onToggleDemo,
  onLeaveSpace,
  onSignOutAll,
}) => {
  const tr = t(lang);
  const [name, setName] = useState(space.name);
  const [color, setColor] = useState(space.avatarColor);
  const [roleLabel, setRoleLabel] = useState(space.roleLabel);
  const [saved, setSaved] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await onUpdateProfile({ name: name.trim(), avatarColor: color, roleLabel });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleCopyMagic = async () => {
    const link = buildMagicInviteLink(space.spaceName, space.spacePassword);
    try {
      await navigator.clipboard.writeText(link);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      window.prompt(tr.copyMagicLink, link);
    }
  };

  return (
    <div className="h-full overflow-y-auto custom-scroll bg-slate-50 dark:bg-slate-950 p-4 space-y-4 pb-24 safe-top">
      <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight px-1">
        {tr.settingsTitle}
      </h1>

      {/* Active Space & Switcher / Admin Card */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 p-5 border border-slate-200/70 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              {tr.yourSpaces} ({spacesCount})
            </div>
            <div className="font-extrabold text-lg text-slate-900 dark:text-white truncate">
              {space.spaceName}
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenSwitcher}
            className="px-3 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 shrink-0"
          >
            <Layers className="w-4 h-4 text-emerald-500" />
            {tr.switchSpace}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleCopyMagic}
            className="py-2.5 px-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60 text-xs font-bold flex items-center justify-center gap-1.5"
          >
            {copiedLink ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
            {copiedLink ? tr.magicLinkCopied : tr.copyMagicLink}
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="py-2.5 px-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 relative"
            >
              <Shield className="w-4 h-4" />
              <span>{tr.adminControlsTitle}</span>
              {pendingCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">
                  {pendingCount}
                </span>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Profile Editor Card */}
      <form
        onSubmit={handleSave}
        className="rounded-3xl bg-white dark:bg-slate-900 p-5 border border-slate-200/70 dark:border-slate-800 shadow-sm space-y-4"
      >
        <div className="flex items-center gap-3.5">
          <Avatar name={name || space.name} color={color} emoji={space.avatarEmoji} size="lg" online showStatus />
          <div className="min-w-0 flex-1">
            <div className="font-bold text-slate-900 dark:text-white">{tr.editProfile}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {space.roleLabel || space.spaceName}
            </div>
          </div>
        </div>

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-2xl bg-slate-100 dark:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          placeholder={tr.namePlaceholder}
        />

        <div className="flex flex-wrap gap-1.5">
          {FAMILY_HUBS.map((hub) => {
            const label = hub.id === 'texas' ? 'Texas' : hub.id.charAt(0).toUpperCase() + hub.id.slice(1);
            return (
              <button
                key={hub.id}
                type="button"
                onClick={() => setRoleLabel(roleLabel === label ? '' : label)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                  roleLabel === label
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2">
          {AVATAR_PALETTES.slice(0, 10).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setColor(p.id)}
              className={`w-7 h-7 rounded-full bg-gradient-to-br ${p.bg} transition ${
                color === p.id ? 'ring-2 ring-offset-2 ring-emerald-500 dark:ring-offset-slate-900 scale-110' : 'opacity-75'
              }`}
            />
          ))}
        </div>

        <button
          type="submit"
          className="w-full py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold flex items-center justify-center gap-2 transition"
        >
          {saved ? <Check className="w-4 h-4" /> : null}
          {saved ? tr.savedToast : tr.saveChanges}
        </button>
      </form>

      {/* 6-Language & Theme Card */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 p-5 border border-slate-200/70 dark:border-slate-800 shadow-sm space-y-4">
        <div>
          <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white mb-2.5">
            <Globe className="w-4 h-4 text-emerald-500" />
            {tr.languageSetting}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {LANGUAGES.map((item) => (
              <button
                key={item.code}
                type="button"
                dir={item.dir}
                onClick={() => onLanguageChange(item.code)}
                className={`py-2.5 px-3 rounded-2xl text-xs font-bold border-2 transition flex items-center justify-center gap-1.5 ${
                  lang === item.code
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <span className="text-base leading-none">{item.flag}</span>
                <span>{item.nativeName}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white mb-2.5">
            {theme === 'dark' ? (
              <Moon className="w-4 h-4 text-indigo-400" />
            ) : (
              <Sun className="w-4 h-4 text-amber-500" />
            )}
            {tr.appearanceSetting}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onThemeChange('light')}
              className={`py-2.5 px-3 rounded-2xl text-sm font-bold border-2 flex items-center justify-center gap-1.5 transition ${
                theme === 'light'
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Sun className="w-4 h-4" />
              {tr.lightMode}
            </button>
            <button
              type="button"
              onClick={() => onThemeChange('dark')}
              className={`py-2.5 px-3 rounded-2xl text-sm font-bold border-2 flex items-center justify-center gap-1.5 transition ${
                theme === 'dark'
                  ? 'border-emerald-500 bg-emerald-950/40 text-emerald-300'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Moon className="w-4 h-4" />
              {tr.darkMode}
            </button>
          </div>
        </div>
      </div>

      {/* Location & Security */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 p-5 border border-slate-200/70 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <MapPin className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-sm text-slate-900 dark:text-white">
                {tr.locationSetting}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{tr.locationSettingSub}</p>
            </div>
          </div>
          <span
            className={`text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
              locationStatus === 'granted'
                ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300'
                : 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300'
            }`}
          >
            {locationStatus === 'granted' ? tr.autoLocationActive : tr.autoLocationOff}
          </span>
        </div>

        <button
          type="button"
          onClick={onRefreshLocation}
          disabled={refreshingLocation}
          className="w-full py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold flex items-center justify-center gap-2 transition"
        >
          <RefreshCw className={`w-4 h-4 ${refreshingLocation ? 'animate-spin' : ''}`} />
          {refreshingLocation ? tr.updatingLocation : tr.refreshLocation}
        </button>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            {tr.securitySetting}
          </div>
          <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
            {tr.encryptionStatus}
          </div>
          <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/80 px-3 py-2 rounded-xl break-all" dir="ltr">
            {tr.familyRoomHash}: {space.familyId}
          </div>
        </div>
      </div>

      {/* PWA Install Guide */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 p-5 border border-slate-200/70 dark:border-slate-800 shadow-sm space-y-2.5">
        <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
          <Smartphone className="w-4 h-4 text-emerald-500" />
          {tr.installAppTitle}
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{tr.installIosTip}</p>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{tr.installAndroidTip}</p>
        {canInstallPwa && (
          <button
            type="button"
            onClick={onInstallPwa}
            className="w-full py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            {tr.installBtn}
          </button>
        )}
      </div>

      {/* Demo Toggle, Leave Space, Sign Out All */}
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={onToggleDemo}
          className={`w-full py-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition ${
            space.demoMode
              ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
          }`}
        >
          <FlaskConical className="w-4 h-4" />
          {space.demoMode ? tr.exitDemoBtn : tr.loadDemoBtn}
        </button>

        <button
          type="button"
          onClick={() => {
            if (window.confirm(tr.leaveSpaceConfirm)) onLeaveSpace();
          }}
          className="w-full py-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border border-amber-200/70 dark:border-amber-900 text-xs font-bold flex items-center justify-center gap-2"
        >
          <Layers className="w-4 h-4" />
          {tr.leaveSpaceBtn}
        </button>

        <button
          type="button"
          onClick={() => {
            if (window.confirm(tr.signOutConfirm)) onSignOutAll();
          }}
          className="w-full py-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200/70 dark:border-rose-900 text-xs font-bold flex items-center justify-center gap-2"
        >
          <LogOut className="w-4 h-4" />
          {tr.signOutBtn}
        </button>
      </div>
    </div>
  );
};
