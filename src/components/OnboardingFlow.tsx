import React, { useState } from 'react';
import {
  Lock,
  Eye,
  EyeOff,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Globe,
  Sparkles,
} from 'lucide-react';
import { Language, LocationData } from '../types';
import { t } from '../lib/i18n';
import { AVATAR_PALETTES, AVATAR_EMOJIS, FAMILY_HUBS } from '../lib/avatars';
import { requestCurrentLocation } from '../lib/geo';
import { Avatar } from './Avatar';

interface OnboardingResult {
  language: Language;
  familyCode: string;
  name: string;
  avatarColor: string;
  avatarEmoji: string;
  roleLabel: string;
  location: LocationData | null;
  locationStatus: 'granted' | 'denied' | 'pending';
}

interface OnboardingFlowProps {
  initialLanguage: Language;
  onLanguageChange: (lang: Language) => void;
  onComplete: (result: OnboardingResult) => void;
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  initialLanguage,
  onLanguageChange,
  onComplete,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const [familyCode, setFamilyCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [codeError, setCodeError] = useState('');
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState('');
  const [roleLabel, setRoleLabel] = useState('');
  const [avatarColor, setAvatarColor] = useState('emerald');
  const [avatarEmoji, setAvatarEmoji] = useState('');
  const [locLoading, setLocLoading] = useState(false);
  const [location, setLocation] = useState<LocationData | null>(null);
  const [locationStatus, setLocationStatus] = useState<'granted' | 'denied' | 'pending'>('pending');

  const tr = t(language);

  const pickLanguage = (lang: Language) => {
    setLanguage(lang);
    onLanguageChange(lang);
  };

  const handleCodeNext = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = familyCode.trim().replace(/\s+/g, '');
    if (cleaned.length < 6) {
      setCodeError(tr.secretCodeError);
      return;
    }
    setCodeError('');
    setStep(3);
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
    if (!name.trim()) {
      setNameError(tr.nameError);
      return;
    }
    setNameError('');

    // If user hasn't clicked the GPS button yet, quietly try requesting once on entry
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

    onComplete({
      language,
      familyCode: familyCode.trim().toUpperCase().replace(/\s+/g, ''),
      name: name.trim(),
      avatarColor,
      avatarEmoji,
      roleLabel: roleLabel.trim(),
      location: finalLoc,
      locationStatus: finalStatus,
    });
  };

  return (
    <div className="min-h-[100dvh] w-full bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-slate-950 dark:via-slate-900 dark:to-emerald-950/40 flex items-center justify-center p-4 overflow-y-auto safe-top safe-bottom">
      <div className="w-full max-w-md bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-[2rem] shadow-2xl shadow-emerald-900/10 dark:shadow-black/40 border border-emerald-100/70 dark:border-slate-800 overflow-hidden">
        {/* Progress Header */}
        <div className="px-6 pt-6 pb-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <div className="font-extrabold text-slate-900 dark:text-white leading-tight">
                  {tr.appName}
                </div>
                <div className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  {tr.tagline}
                </div>
              </div>
            </div>
            <span className="text-xs font-bold text-slate-400">{step}/3</span>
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

        {/* Step 1: Language Selection */}
        {step === 1 && (
          <div className="px-6 pb-7 pt-2 space-y-6 animate-fade-in">
            <div className="text-center space-y-1.5">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
                <Globe className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {tr.chooseLanguage}
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">{tr.chooseLanguageSub}</p>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <button
                type="button"
                onClick={() => pickLanguage('rw')}
                className={`p-4 rounded-2xl border-2 text-left transition flex items-center justify-between ${
                  language === 'rw'
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 shadow-sm'
                    : 'border-slate-200 dark:border-slate-800 hover:border-emerald-300'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span className="text-3xl leading-none">🇷🇼</span>
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white text-base">
                      Kinyarwanda
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Kuri Papa, Mama n’umuryango wose
                    </div>
                  </div>
                </div>
                {language === 'rw' && <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" />}
              </button>

              <button
                type="button"
                onClick={() => pickLanguage('en')}
                className={`p-4 rounded-2xl border-2 text-left transition flex items-center justify-between ${
                  language === 'en'
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 shadow-sm'
                    : 'border-slate-200 dark:border-slate-800 hover:border-emerald-300'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span className="text-3xl leading-none">🇺🇸</span>
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white text-base">
                      English
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Full interface in English
                    </div>
                  </div>
                </div>
                {language === 'en' && <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" />}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setStep(2)}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 active:scale-[0.99] transition"
            >
              {tr.continueBtn}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Step 2: Family Secret Code */}
        {step === 2 && (
          <form onSubmit={handleCodeNext} className="px-6 pb-7 pt-2 space-y-5 animate-fade-in">
            <div className="text-center space-y-1.5">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-3">
                <Lock className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {tr.secretCodeTitle}
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">{tr.secretCodeSub}</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {tr.secretCodeLabel}
              </label>
              <div className="relative">
                <input
                  type={showCode ? 'text' : 'password'}
                  value={familyCode}
                  onChange={(e) => {
                    setFamilyCode(e.target.value);
                    setCodeError('');
                  }}
                  placeholder={tr.secretCodePlaceholder}
                  autoCapitalize="characters"
                  autoCorrect="off"
                  className="w-full rounded-2xl bg-slate-100 dark:bg-slate-800 pl-4 pr-12 py-3.5 text-base font-bold tracking-wider uppercase text-slate-900 dark:text-white placeholder:font-normal placeholder:tracking-normal placeholder:normal-case placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => setShowCode((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  aria-label={showCode ? tr.hideCode : tr.showCode}
                >
                  {showCode ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {codeError && <p className="text-xs font-semibold text-rose-500 mt-1.5">{codeError}</p>}
            </div>

            <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-800/60 p-3.5 flex gap-2.5">
              <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <p className="text-xs leading-relaxed text-emerald-900 dark:text-emerald-200">
                {tr.secretCodeHint}
              </p>
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold flex items-center justify-center gap-1 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
              >
                <ArrowLeft className="w-4 h-4" />
                {tr.backBtn}
              </button>
              <button
                type="submit"
                className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 active:scale-[0.99] transition"
              >
                {tr.continueBtn}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Profile + Automatic Safety Location Permission */}
        {step === 3 && (
          <form onSubmit={handleFinish} className="px-6 pb-7 pt-2 space-y-5 animate-fade-in">
            <div className="text-center">
              <div className="inline-flex justify-center mb-3">
                <Avatar name={name || 'UM'} color={avatarColor} emoji={avatarEmoji} size="xl" online showStatus />
              </div>
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {tr.profileTitle}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{tr.profileSub}</p>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  {tr.yourName}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setNameError('');
                  }}
                  placeholder={tr.namePlaceholder}
                  maxLength={32}
                  className="w-full rounded-2xl bg-slate-100 dark:bg-slate-800 px-4 py-3 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                {nameError && <p className="text-xs font-semibold text-rose-500 mt-1">{nameError}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  {tr.yourLocationTag}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {FAMILY_HUBS.map((hub) => {
                    const label = hub.id === 'texas' ? 'Texas' : hub.id.charAt(0).toUpperCase() + hub.id.slice(1);
                    const active = roleLabel === label;
                    return (
                      <button
                        key={hub.id}
                        type="button"
                        onClick={() => setRoleLabel(active ? '' : label)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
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
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  {tr.chooseColor}
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {AVATAR_PALETTES.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setAvatarColor(p.id)}
                      className={`h-9 rounded-xl bg-gradient-to-br ${p.bg} transition ${
                        avatarColor === p.id
                          ? 'ring-2 ring-offset-2 ring-emerald-500 dark:ring-offset-slate-900 scale-105'
                          : 'opacity-75 hover:opacity-100'
                      }`}
                      aria-label={p.label}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  {tr.chooseEmoji}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {AVATAR_EMOJIS.map((em, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setAvatarEmoji(em)}
                      className={`w-9 h-9 rounded-xl text-base flex items-center justify-center border transition ${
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

              {/* Safety Location Request Card */}
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 p-3.5 space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-xs text-slate-900 dark:text-white">
                      {tr.locationStepTitle}
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400 mt-0.5">
                      {tr.locationStepSub}
                    </p>
                  </div>
                </div>

                {locationStatus === 'granted' ? (
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-2 rounded-xl">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span className="truncate">
                      {location?.placeLabel ? `${tr.locationGranted} (${location.placeLabel})` : tr.locationGranted}
                    </span>
                  </div>
                ) : locationStatus === 'denied' ? (
                  <div className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 px-3 py-2 rounded-xl">
                    {tr.locationDeniedNote}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleEnableLocation}
                    disabled={locLoading}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition disabled:opacity-60"
                  >
                    <MapPin className="w-4 h-4" />
                    {locLoading ? tr.updatingLocation : tr.enableLocationBtn}
                  </button>
                )}
              </div>
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 transition"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="submit"
                className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold shadow-lg shadow-emerald-500/25 active:scale-[0.99] transition"
              >
                {tr.enterFamilyBtn}
              </button>
            </div>
            <p className="text-[11px] text-center text-slate-400 flex items-center justify-center gap-1">
              <Lock className="w-3 h-3 shrink-0" />
              {tr.encryptedNote}
            </p>
          </form>
        )}
      </div>
    </div>
  );
};
