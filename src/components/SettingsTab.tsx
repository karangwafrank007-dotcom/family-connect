import React, { useState } from 'react';
import {
  Globe,
  Moon,
  Sun,
  MapPin,
  ShieldCheck,
  RefreshCw,
  LogOut,
  Download,
  Smartphone,
  Check,
  FlaskConical,
} from 'lucide-react';
import { Language, LocalSession, ThemeMode } from '../types';
import { t } from '../lib/i18n';
import { AVATAR_PALETTES, FAMILY_HUBS } from '../lib/avatars';
import { Avatar } from './Avatar';

interface SettingsTabProps {
  session: LocalSession;
  locationStatus: 'granted' | 'denied' | 'pending';
  refreshingLocation: boolean;
  canInstallPwa: boolean;
  onInstallPwa: () => void;
  onLanguageChange: (lang: Language) => void;
  onThemeChange: (theme: ThemeMode) => void;
  onUpdateProfile: (patch: { name: string; avatarColor: string; roleLabel: string }) => Promise<void> | void;
  onRefreshLocation: () => void;
  onToggleDemo: () => void;
  onSignOut: () => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  session,
  locationStatus,
  refreshingLocation,
  canInstallPwa,
  onInstallPwa,
  onLanguageChange,
  onThemeChange,
  onUpdateProfile,
  onRefreshLocation,
  onToggleDemo,
  onSignOut,
}) => {
  const tr = t(session.language);
  const [name, setName] = useState(session.name);
  const [color, setColor] = useState(session.avatarColor);
  const [roleLabel, setRoleLabel] = useState(session.roleLabel);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await onUpdateProfile({ name: name.trim(), avatarColor: color, roleLabel });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="h-full overflow-y-auto custom-scroll bg-slate-50 dark:bg-slate-950 p-4 space-y-4 pb-24 safe-top">
      <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight px-1">
        {tr.settingsTitle}
      </h1>

      {/* Profile Editor Card */}
      <form
        onSubmit={handleSave}
        className="rounded-3xl bg-white dark:bg-slate-900 p-5 border border-slate-200/70 dark:border-slate-800 shadow-sm space-y-4"
      >
        <div className="flex items-center gap-3.5">
          <Avatar name={name || session.name} color={color} emoji={session.avatarEmoji} size="lg" online showStatus />
          <div className="min-w-0 flex-1">
            <div className="font-bold text-slate-900 dark:text-white">{tr.editProfile}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {session.roleLabel || 'Umuryango Member'}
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

      {/* Language & Theme */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 p-5 border border-slate-200/70 dark:border-slate-800 shadow-sm space-y-4">
        <div>
          <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white mb-2.5">
            <Globe className="w-4 h-4 text-emerald-500" />
            {tr.languageSetting}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onLanguageChange('rw')}
              className={`py-2.5 px-3 rounded-2xl text-sm font-bold border-2 transition ${
                session.language === 'rw'
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              🇷🇼 Kinyarwanda
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              className={`py-2.5 px-3 rounded-2xl text-sm font-bold border-2 transition ${
                session.language === 'en'
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              🇺🇸 English
            </button>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white mb-2.5">
            {session.theme === 'dark' ? (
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
                session.theme === 'light'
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
                session.theme === 'dark'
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
          <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/80 px-3 py-2 rounded-xl break-all">
            {tr.familyRoomHash}: {session.familyId}
          </div>
        </div>
      </div>

      {/* PWA Install Guide */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 p-5 border border-slate-200/70 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
          <Smartphone className="w-4 h-4 text-emerald-500" />
          {tr.installAppTitle}
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {tr.installIosTip}
        </p>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {tr.installAndroidTip}
        </p>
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

      {/* Demo Toggle & Sign Out */}
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={onToggleDemo}
          className={`w-full py-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition ${
            session.demoMode
              ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
          }`}
        >
          <FlaskConical className="w-4 h-4" />
          {session.demoMode ? tr.exitDemoBtn : tr.loadDemoBtn}
        </button>

        <button
          type="button"
          onClick={() => {
            if (window.confirm(tr.signOutConfirm)) onSignOut();
          }}
          className="w-full py-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200/70 dark:border-rose-900 text-xs font-bold flex items-center justify-center gap-2 hover:bg-rose-100 dark:hover:bg-rose-950/70 transition"
        >
          <LogOut className="w-4 h-4" />
          {tr.signOutBtn}
        </button>
      </div>
    </div>
  );
};
