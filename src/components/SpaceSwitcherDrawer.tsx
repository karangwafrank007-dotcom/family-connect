import React from 'react';
import { X, Plus, Check, Shield, Clock, Trash2, Layers } from 'lucide-react';
import { Language, SavedSpace } from '../types';
import { t } from '../lib/i18n';
import { Avatar } from './Avatar';

interface SpaceSwitcherDrawerProps {
  lang: Language;
  spaces: SavedSpace[];
  activeFamilyId: string;
  onSelectSpace: (space: SavedSpace) => void;
  onAddSpace: () => void;
  onLeaveSpace: (familyId: string) => void;
  onClose: () => void;
}

export const SpaceSwitcherDrawer: React.FC<SpaceSwitcherDrawerProps> = ({
  lang,
  spaces,
  activeFamilyId,
  onSelectSpace,
  onAddSpace,
  onLeaveSpace,
  onClose,
}) => {
  const tr = t(lang);

  return (
    <div
      className="fixed inset-0 z-[65] flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm p-0 sm:p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-[2rem] sm:rounded-[2rem] shadow-2xl overflow-hidden animate-slide-up max-h-[85dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <h2 className="font-extrabold text-lg text-slate-900 dark:text-white">
              {tr.yourSpaces} ({spaces.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scroll p-4 space-y-2.5">
          {spaces.map((space) => {
            const active = space.familyId === activeFamilyId;
            return (
              <div
                key={space.familyId}
                className={`flex items-center gap-2 p-2.5 rounded-2xl border-2 transition ${
                  active
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                    : 'border-slate-200 dark:border-slate-800 hover:border-emerald-300'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectSpace(space);
                    onClose();
                  }}
                  className="flex-1 min-w-0 flex items-center gap-3 text-start"
                >
                  <Avatar
                    name={space.spaceName}
                    color={space.avatarColor}
                    emoji={space.avatarEmoji}
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-extrabold text-sm text-slate-900 dark:text-white truncate flex items-center gap-1.5">
                      <span className="truncate">{space.spaceName}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {space.name}
                      </span>
                      {space.isCreator && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300">
                          <Shield className="w-2.5 h-2.5" />
                          {tr.adminBadge}
                        </span>
                      )}
                      {space.approvalStatus === 'pending' && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300">
                          <Clock className="w-2.5 h-2.5" />
                          {tr.pendingBadge}
                        </span>
                      )}
                      {active && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300">
                          <Check className="w-2.5 h-2.5" />
                          {tr.activeBadge}
                        </span>
                      )}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(tr.leaveSpaceConfirm)) {
                      onLeaveSpace(space.familyId);
                    }
                  }}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition shrink-0"
                  title={tr.leaveSpaceBtn}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>

        <div className="p-4 border-t border-slate-100 dark:border-slate-800 pb-safe">
          <button
            type="button"
            onClick={() => {
              onClose();
              onAddSpace();
            }}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 active:scale-[0.99] transition"
          >
            <Plus className="w-4 h-4" />
            {tr.addAnotherSpace}
          </button>
        </div>
      </div>
    </div>
  );
};
