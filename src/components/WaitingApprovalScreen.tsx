import React from 'react';
import { Clock, ShieldX, UserX, Globe, Layers, LogOut } from 'lucide-react';
import { Language, MemberStatus } from '../types';
import { t } from '../lib/i18n';

interface WaitingApprovalScreenProps {
  spaceName: string;
  status: MemberStatus;
  lang: Language;
  hasOtherSpaces: boolean;
  onOpenLanguage: () => void;
  onOpenSwitcher: () => void;
  onLeaveSpace: () => void;
}

export const WaitingApprovalScreen: React.FC<WaitingApprovalScreenProps> = ({
  spaceName,
  status,
  lang,
  hasOtherSpaces,
  onOpenLanguage,
  onOpenSwitcher,
  onLeaveSpace,
}) => {
  const tr = t(lang);
  const isPending = status === 'pending';
  const isRejected = status === 'rejected';

  const title = isPending
    ? tr.waitingTitle
    : isRejected
    ? tr.rejectedTitle
    : tr.removedTitle;

  const sub = isPending
    ? tr.waitingSub(spaceName)
    : isRejected
    ? tr.rejectedSub(spaceName)
    : tr.removedSub(spaceName);

  return (
    <div className="min-h-[100dvh] w-full bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-slate-950 dark:via-slate-900 dark:to-emerald-950/30 flex items-center justify-center p-4 safe-top safe-bottom">
      <div className="w-full max-w-md bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-[2rem] shadow-2xl border border-emerald-100 dark:border-slate-800 p-7 text-center space-y-5 animate-fade-in">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onOpenLanguage}
            className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300"
            title={tr.changeLanguage}
          >
            <Globe className="w-4 h-4" />
          </button>
        </div>

        <div className="relative mx-auto w-20 h-20 flex items-center justify-center">
          {isPending && (
            <span className="absolute inset-0 rounded-full bg-amber-400/30 animate-pulse-ring" />
          )}
          <div
            className={`relative w-20 h-20 rounded-3xl flex items-center justify-center shadow-lg ${
              isPending
                ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white'
                : 'bg-gradient-to-br from-rose-500 to-red-600 text-white'
            }`}
          >
            {isPending ? (
              <Clock className="w-10 h-10" />
            ) : isRejected ? (
              <ShieldX className="w-10 h-10" />
            ) : (
              <UserX className="w-10 h-10" />
            )}
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {title}
          </h1>
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{sub}</p>
          {isPending && (
            <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/70 rounded-2xl p-3 mt-2">
              {tr.waitingTip}
            </p>
          )}
        </div>

        <div className="space-y-2.5 pt-2">
          {hasOtherSpaces && (
            <button
              type="button"
              onClick={onOpenSwitcher}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-md"
            >
              <Layers className="w-4 h-4" />
              {tr.switchSpace}
            </button>
          )}

          <button
            type="button"
            onClick={onLeaveSpace}
            className="w-full py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-700 dark:text-slate-200 hover:text-rose-600 text-sm font-bold flex items-center justify-center gap-2 transition"
          >
            <LogOut className="w-4 h-4" />
            {tr.leaveRequestBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
