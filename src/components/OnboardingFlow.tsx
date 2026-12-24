import React, { useState } from 'react';
import {
  Globe,
  PlusCircle,
  LogIn,
  Lock,
  Eye,
  EyeOff,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Link2,
  X,
} from 'lucide-react';
import { Language, LocationData } from '../types';
import { LANGUAGES, isRtl, t } from '../lib/i18n';
import { AVATAR_PALETTES, AVATAR_EMOJIS, FAMILY_HUBS } from '../lib/avatars';
import { requestCurrentLocation } from '../lib/geo';
import { Avatar } from './Avatar';

export interface OnboardingResult {
  mode: 'create' | 'join';
  language: Language;
  spaceName: string;
  spacePassword: string;
  requireApproval: boolean;
  name: string;
  avatarColor: string;
  avatarEmoji: string;
  roleLabel: string;
  location: LocationData | null;
  locationStatus: 'granted' | 'denied' | 'pending';
}

interface OnboardingFlowProps {
  initialLanguage: Language;
  skipLanguageStep?: boolean;
  prefillSpaceName?: string;
  prefillSpacePassword?: string;
  onLanguageChange: (lang: Language) => void;
  onCancel?: () => void;
  onComplete: (result: OnboardingResult) => Promise<void> | void;
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  initialLanguage,
  skipLanguageStep = false,
  prefillSpaceName,
  prefillSpacePassword,
  onLanguageChange,
  onCancel,
  onComplete,
}) => {
  const hasMagicPrefill = Boolean(prefillSpaceName && prefillSpacePassword);
  const [step, setStep] = useState<1 | 2 | 3>(skipLanguageStep ? (hasMagicPrefill ? 3 : 2) : 1);
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const [mode, setMode] = useState<'create' | 'join'>(hasMagicPrefill ? 'join' : 'create');

  const [spaceName, setSpaceName] = useState(prefillSpaceName || '');
  const [spacePassword, setSpacePassword] = useState(prefillSpacePassword || '');
  const [showPass, setShowPass] = useState(false);
  const [requireApproval, setRequireApproval] = useState(true);
  const [formError, setFormError] = useState('');

  const [name, setName] = useState('');
  const [roleLabel, setRoleLabel] = useState('');
  const [avatarColor, setAvatarColor] = useState('emerald');
  const [avatarEmoji, setAvatarEmoji] = useState('');
  const [locLoading, setLocLoading] = useState(false);
  const [location, setLocation] = useState<LocationData | null>(null);
  const [locationStatus, setLocationStatus] = useState<'granted' | 'denied' | 'pending'>('pending');
  const [submitting, setSubmitting] = useState(false);

  const tr = t(language);
  const rtl = isRtl(language);

  const pickLanguage = (lang: Language) => {
    setLanguage(lang);
    onLanguageChange(lang);
  };

  const handleEnableLocation = async () => {
    setLocLoading(true);
    try {
      const loc = await requestCurrentLocation();
      setLocation(loc);
      setLocationStatus('granted');
      if (!roleLabel && loc.placeLabel) {
        setRoleLabel(loc.placeLabel.split(',')[0]);
      }
    } catch {
      setLocationStatus('denied');
    } finally {
      setLocLoading(false);
    }
  };

  const handleFinish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (spaceName.trim().length < 3) {
      setFormError(tr.spaceNameError);
      return;
    }
    if (spacePassword.trim().replace(/\s+/g, '').length < 6) {
      setFormError(tr.spacePasswordError);
      return;
    }
    if (!name.trim()) {
      setFormError(tr.nameError);
      return;
    }
    setFormError('');
    setSubmitting(true);

    let finalLoc = location;
    let finalStatus = locationStatus;
    if (finalStatus === 'pending' && 'geolocation' in navigator) {
      try {
        finalLoc = await requestCurrentLocation();
        finalStatus = 'granted';
      } catch {
        finalStatus = 'denied';
      }
    }

    try {
      await onComplete({
        mode,
        language,
        spaceName: spaceName.trim(),
        spacePassword: spacePassword.trim().toUpperCase().replace(/\s+/g, ''),
        requireApproval: mode === 'create' ? requireApproval : false,
        name: name.trim(),
        avatarColor,
        avatarEmoji,
        roleLabel: roleLabel.trim(),
        location: finalLoc,
        locationStatus: finalStatus,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const NextIcon = rtl ? ArrowLeft : ArrowRight;
  const BackIcon = rtl ? ArrowRight : ArrowLeft;

  return (
    <div className="min-h-[100dvh] w-full bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-slate-950 dark:via-slate-900 dark:to-emerald-950/40 flex items-center justify-center p-4 overflow-y-auto safe-top safe-bottom">
      <div className="w-full max-w-md bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-[2rem] shadow-2xl shadow-emerald-900/10 dark:shadow-black/40 border border-emerald-100/70 dark:border-slate-800 overflow-hidden my-auto">
        {/* Progress Header */}
        <div className="px-6 pt-5 pb-4">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30 shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="font-extrabold text-slate-900 dark:text-white leading-tight truncate">
                  {tr.appName}
                </div>
                <div className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 truncate">
                  {tr.tagline}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {step !== 1 && (
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center"
                  title={tr.changeLanguage}
                >
                  <Globe className="w-4 h-4" />
                </button>
              )}
              {onCancel && (
                <button
                  type="button"
                  onClick={onCancel}
                  className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center"
                  title={tr.cancel}
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="flex gap-2">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                  s <= step ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-800'
                }`}
              />
            ))}
          </div>
        </div>

        {/* STEP 1: Multi-Language Picker (6 Languages) */}
        {step === 1 && (
          <div className="px-6 pb-7 pt-1 space-y-5 animate-fade-in">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2">
                <Globe className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {tr.chooseLanguage}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">{tr.chooseLanguageSub}</p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {LANGUAGES.map((item) => {
                const active = language === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    dir={item.dir}
                    onClick={() => pickLanguage(item.code)}
                    className={`p-3.5 rounded-2xl border-2 text-start transition flex items-center justify-between gap-2 ${
                      active
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 hover:border-emerald-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-2xl leading-none shrink-0">{item.flag}</span>
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-slate-900 dark:text-white truncate">
                          {item.nativeName}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                          {item.englishName}
                        </div>
                      </div>
                    </div>
                    {active && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setStep(hasMagicPrefill ? 3 : 2)}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 active:scale-[0.99] transition"
            >
              {tr.continueBtn}
              <NextIcon className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STEP 2: Multi-Space Lobby (Create or Join) */}
        {step === 2 && (
          <div className="px-6 pb-7 pt-1 space-y-5 animate-fade-in">
            <div className="text-center space-y-1.5">
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {tr.lobbyTitle}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">{tr.lobbySub}</p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => {
                  setMode('create');
                  setFormError('');
                  setStep(3);
                }}
                className="w-full p-5 rounded-3xl border-2 border-emerald-200 dark:border-emerald-800/70 bg-gradient-to-br from-emerald-50 to-teal-50/70 dark:from-emerald-950/50 dark:to-slate-800 hover:border-emerald-500 text-start transition flex items-start gap-4 group active:scale-[0.99]"
              >
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shrink-0 shadow-md">
                  <PlusCircle className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-extrabold text-base text-slate-900 dark:text-white">
                    {tr.createSpaceTitle}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    {tr.createSpaceDesc}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode('join');
                  setFormError('');
                  setStep(3);
                }}
                className="w-full p-5 rounded-3xl border-2 border-sky-200 dark:border-sky-800/70 bg-gradient-to-br from-sky-50 to-indigo-50/60 dark:from-sky-950/40 dark:to-slate-800 hover:border-sky-500 text-start transition flex items-start gap-4 group active:scale-[0.99]"
              >
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md">
                  <LogIn className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-extrabold text-base text-slate-900 dark:text-white">
                    {tr.joinSpaceTitle}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    {tr.joinSpaceDesc}
                  </p>
                </div>
              </button>
            </div>

            {!skipLanguageStep && (
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <BackIcon className="w-4 h-4" />
                {tr.backBtn}
              </button>
            )}
          </div>
        )}

        {/* STEP 3: Space Credentials + Profile + Safety Location */}
        {step === 3 && (
          <form onSubmit={handleFinish} className="px-6 pb-7 pt-1 space-y-4 animate-fade-in">
            <div className="text-center">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold mb-2">
                {mode === 'create' ? <PlusCircle className="w-3.5 h-3.5" /> : <LogIn className="w-3.5 h-3.5" />}
                {mode === 'create' ? tr.createSpaceTitle : tr.joinSpaceTitle}
              </div>
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {tr.profileTitle}
              </h1>
            </div>

            {hasMagicPrefill && mode === 'join' && (
              <div className="rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/60 p-3 flex items-center gap-2 text-xs font-semibold text-sky-800 dark:text-sky-200">
                <Link2 className="w-4 h-4 shrink-0" />
                <span>{tr.magicLinkDetected}</span>
              </div>
            )}

            {/* Space Name & Password */}
            <div className="space-y-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-3.5 border border-slate-200/70 dark:border-slate-700">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {tr.spaceNameLabel}
                </label>
                <input
                  type="text"
                  value={spaceName}
                  onChange={(e) => {
                    setSpaceName(e.target.value);
                    setFormError('');
                  }}
                  placeholder={tr.spaceNamePlaceholder}
                  maxLength={48}
                  className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-sm font-semibold text-slate-900 dark:text-white placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {tr.spacePasswordLabel}
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={spacePassword}
                    onChange={(e) => {
                      setSpacePassword(e.target.value);
                      setFormError('');
                    }}
                    placeholder={tr.spacePasswordPlaceholder}
                    autoCapitalize="characters"
                    autoCorrect="off"
                    dir="ltr"
                    className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3.5 pr-10 py-2.5 text-sm font-bold tracking-wider uppercase text-slate-900 dark:text-white placeholder:font-normal placeholder:tracking-normal placeholder:normal-case placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
                    aria-label={showPass ? tr.hideCode : tr.showCode}
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-500 shrink-0" />
                  <span>{tr.spacePasswordHint}</span>
                </p>
              </div>

              {mode === 'create' && (
                <button
                  type="button"
                  onClick={() => setRequireApproval((v) => !v)}
                  className="w-full pt-2 border-t border-slate-200/70 dark:border-slate-700 flex items-center justify-between gap-2 text-start"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      {tr.requireApprovalLabel}
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      {tr.requireApprovalDesc}
                    </p>
                  </div>
                  <div
                    className={`w-11 h-6 rounded-full p-0.5 transition shrink-0 flex items-center ${
                      requireApproval ? 'bg-emerald-500 justify-end' : 'bg-slate-300 dark:bg-slate-600 justify-start'
                    }`}
                  >
                    <div className="w-5 h-5 rounded-full bg-white shadow" />
                  </div>
                </button>
              )}
            </div>

            {/* Avatar + Name */}
            <div className="flex items-center gap-3">
              <Avatar name={name || 'ME'} color={avatarColor} emoji={avatarEmoji} size="lg" online showStatus />
              <div className="flex-1 min-w-0">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {tr.yourName}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setFormError('');
                  }}
                  placeholder={tr.namePlaceholder}
                  maxLength={32}
                  className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Location tag chips */}
            <div className="flex flex-wrap gap-1.5">
              {FAMILY_HUBS.map((hub) => {
                const label = hub.id === 'texas' ? 'Texas' : hub.id.charAt(0).toUpperCase() + hub.id.slice(1);
                const active = roleLabel === label;
                return (
                  <button
                    key={hub.id}
                    type="button"
                    onClick={() => setRoleLabel(active ? '' : label)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition ${
                      active
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Colors & Emoji */}
            <div className="space-y-2">
              <div className="grid grid-cols-6 gap-1.5">
                {AVATAR_PALETTES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setAvatarColor(p.id)}
                    className={`h-7 rounded-lg bg-gradient-to-br ${p.bg} transition ${
                      avatarColor === p.id
                        ? 'ring-2 ring-offset-2 ring-emerald-500 dark:ring-offset-slate-900 scale-105'
                        : 'opacity-75 hover:opacity-100'
                    }`}
                    aria-label={p.label}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-1">
                {AVATAR_EMOJIS.map((em, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAvatarEmoji(em)}
                    className={`w-8 h-8 rounded-lg text-sm flex items-center justify-center border transition ${
                      avatarEmoji === em
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'
                    }`}
                  >
                    {em || 'Ab'}
                  </button>
                ))}
              </div>
            </div>

            {/* Safety GPS card */}
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 p-3 space-y-2">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="font-bold text-xs text-slate-900 dark:text-white">
                    {tr.locationStepTitle}
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    {tr.locationStepSub}
                  </p>
                </div>
              </div>
              {locationStatus === 'granted' ? (
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span className="truncate">{location?.placeLabel || tr.locationGranted}</span>
                </div>
              ) : locationStatus === 'denied' ? (
                <p className="text-[11px] text-amber-600 dark:text-amber-300">{tr.locationDeniedNote}</p>
              ) : (
                <button
                  type="button"
                  onClick={handleEnableLocation}
                  disabled={locLoading}
                  className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-60"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  {locLoading ? tr.updatingLocation : tr.enableLocationBtn}
                </button>
              )}
            </div>

            {formError && (
              <div className="text-xs font-semibold text-rose-500 text-center">{formError}</div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold flex items-center justify-center"
              >
                <BackIcon className="w-4 h-4" />
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-sm shadow-lg shadow-emerald-500/25 disabled:opacity-60 active:scale-[0.99] transition"
              >
                {mode === 'create' ? tr.createAndEnterBtn : tr.joinAndEnterBtn}
              </button>
            </div>

            <p className="text-[10px] text-center text-slate-400 flex items-center justify-center gap-1">
              <Lock className="w-3 h-3 shrink-0" />
              {tr.encryptedNote}
            </p>
          </form>
        )}
      </div>
    </div>
  );
};
