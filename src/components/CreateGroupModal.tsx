import React, { useState } from 'react';
import { X, Users, Check } from 'lucide-react';
import { Language, MemberProfile } from '../types';
import { t } from '../lib/i18n';
import { AVATAR_PALETTES } from '../lib/avatars';
import { Avatar } from './Avatar';

interface CreateGroupModalProps {
  lang: Language;
  members: MemberProfile[];
  currentUid: string;
  onClose: () => void;
  onCreate: (params: { name: string; color: string; memberIds: string[] }) => Promise<void> | void;
}

const GROUP_PRESETS = ['Gasabo House', 'Ruhango Parents', 'Kigali Crew', 'Siblings', 'Texas ↔ Kigali'];

export const CreateGroupModal: React.FC<CreateGroupModalProps> = ({
  lang,
  members,
  currentUid,
  onClose,
  onCreate,
}) => {
  const tr = t(lang);
  const [name, setName] = useState('');
  const [color, setColor] = useState('ocean');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const others = members.filter((m) => m.uid !== currentUid);

  const toggleMember = (uid: string) => {
    setSelectedIds((prev) =>
      prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || selectedIds.length === 0 || submitting) return;
    setSubmitting(true);
    try {
      await onCreate({ name: name.trim(), color, memberIds: selectedIds });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm p-0 sm:p-4 animate-fade-in">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden animate-slide-up max-h-[90dvh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <h2 className="font-bold text-lg text-slate-900 dark:text-white">{tr.createGroupTitle}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto custom-scroll p-5 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              {tr.groupNameLabel}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={tr.groupNamePlaceholder}
              maxLength={40}
              className="w-full rounded-2xl bg-slate-100 dark:bg-slate-800 px-4 py-3 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              required
            />
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2.5 mb-1.5">
              {tr.groupPresetsLabel}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {GROUP_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setName(preset)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                    name === preset
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              {tr.chooseColor}
            </label>
            <div className="flex flex-wrap gap-2">
              {AVATAR_PALETTES.slice(0, 8).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setColor(p.id)}
                  className={`w-8 h-8 rounded-full bg-gradient-to-br ${p.bg} flex items-center justify-center transition ${
                    color === p.id ? 'ring-2 ring-offset-2 ring-emerald-500 dark:ring-offset-slate-900 scale-110' : 'opacity-80 hover:opacity-100'
                  }`}
                >
                  {color === p.id && <Check className="w-4 h-4 text-white" />}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              {tr.selectMembers} ({selectedIds.length})
            </label>
            {others.length === 0 ? (
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-4 text-sm text-slate-500 dark:text-slate-400 text-center">
                {tr.noMessagesYet}
              </div>
            ) : (
              <div className="space-y-2">
                {others.map((m) => {
                  const active = selectedIds.includes(m.uid);
                  return (
                    <button
                      key={m.uid}
                      type="button"
                      onClick={() => toggleMember(m.uid)}
                      className={`w-full flex items-center gap-3 p-2.5 rounded-2xl border transition text-left ${
                        active
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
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
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                          {m.name}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {m.roleLabel || m.location?.placeLabel || (m.online ? tr.online : tr.offline)}
                        </div>
                      </div>
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center border ${
                          active
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pt-2 pb-safe">
            <button
              type="submit"
              disabled={!name.trim() || selectedIds.length === 0 || submitting}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold shadow-lg shadow-emerald-500/25 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.99] transition"
            >
              {tr.createBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
