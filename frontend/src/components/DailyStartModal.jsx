import React, { useMemo, useState } from 'react';
import { authHeaders, apiUrl } from '../lib/api';
import { useToast } from '../context/ToastContext';

const starterDailies = [
  { title: 'Drink water before noon', attributeTag: 'vitality', goldReward: 15 },
  { title: 'Move for 20 minutes', attributeTag: 'strength', goldReward: 25 },
  { title: 'Plan the top 3 priorities', attributeTag: 'discipline', goldReward: 20 },
];

const DailyStartModal = ({ user, token, tasks, onCreated }) => {
  const { showToast } = useToast();
  const [entries, setEntries] = useState(starterDailies);
  const [isSaving, setIsSaving] = useState(false);
  const dailies = useMemo(() => tasks.filter((task) => task.type === 'daily'), [tasks]);
  const todayKey = useMemo(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  }, []);

  const storageKey = user?.id ? `pixel-quest-daily-start:${user.id}:${todayKey}` : null;

  const closeForToday = () => {
    if (storageKey) localStorage.setItem(storageKey, 'complete');
    onCreated?.();
  };

  const updateEntry = (index, field, value) => {
    setEntries((current) => current.map((entry, entryIndex) => (
      entryIndex === index ? { ...entry, [field]: value } : entry
    )));
  };

  const addEntry = () => {
    setEntries((current) => [
      ...current,
      { title: '', attributeTag: 'discipline', goldReward: 20 },
    ]);
  };

  const saveDailies = async () => {
    const planned = entries.filter((entry) => entry.title.trim());
    if (planned.length === 0 && dailies.length === 0) {
      showToast('Add at least one daily quest to begin.', 'error');
      return;
    }

    setIsSaving(true);
    try {
      await Promise.all(planned.map((entry) => fetch(apiUrl('/api/tasks'), {
        method: 'POST',
        headers: authHeaders(token, { 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          title: entry.title.trim(),
          type: 'daily',
          goldReward: Number(entry.goldReward) || 10,
          attributeTag: entry.attributeTag,
        }),
      })));
      showToast(planned.length > 0 ? 'Daily quests prepared!' : 'Daily plan confirmed!', 'success');
      closeForToday();
    } catch (error) {
      showToast('Could not prepare dailies. Try again.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-[fadeIn_0.2s_ease-out]">
      <div className="max-w-3xl w-full bg-surface border-4 border-primary shadow-[12px_12px_0px_0px_rgba(0,0,0,0.35)] animate-[questPop_0.32s_ease-out] relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-2 bg-[linear-gradient(90deg,#00734e,#ffca51,#006b99,#00734e)] bg-[length:200%_100%] animate-[shimmer_2s_linear_infinite]" />
        <div className="p-6 md:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-pixel text-[8px] uppercase tracking-widest text-secondary mb-3">First login today</p>
              <h2 className="font-headline text-3xl md:text-4xl font-black uppercase tracking-tight text-on-surface">
                Prepare Today&apos;s Daily Quests
              </h2>
              <p className="text-sm text-on-surface-variant mt-2 max-w-xl">
                Set the quests that make today count. Existing dailies stay in your logbook, and new ones are added to the board.
              </p>
            </div>
            <div className="hidden md:flex w-20 h-20 bg-primary-container border-4 border-primary items-center justify-center animate-[float_3s_ease-in-out_infinite]">
              <span className="material-symbols-outlined text-4xl text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>flag</span>
            </div>
          </div>

          {dailies.length > 0 && (
            <div className="bg-surface-container-low border-2 border-outline-variant p-4">
              <h3 className="font-headline font-black uppercase text-sm mb-3">Already on today&apos;s board</h3>
              <div className="flex flex-wrap gap-2">
                {dailies.slice(0, 6).map((daily) => (
                  <span key={daily.id} className="bg-surface-container-high border border-outline-variant px-3 py-2 font-headline text-xs uppercase">
                    {daily.title}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3">
            {entries.map((entry, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-[1fr_150px_110px] gap-3 bg-surface-container-lowest border-2 border-outline-variant p-3">
                <input
                  value={entry.title}
                  onChange={(event) => updateEntry(index, 'title', event.target.value)}
                  className="bg-surface border-2 border-outline-variant px-3 py-2 font-headline focus:outline-none focus:border-primary"
                  placeholder="Daily quest"
                />
                <select
                  value={entry.attributeTag}
                  onChange={(event) => updateEntry(index, 'attributeTag', event.target.value)}
                  className="bg-surface border-2 border-outline-variant px-3 py-2 font-headline focus:outline-none focus:border-primary"
                >
                  <option value="strength">Strength</option>
                  <option value="intelligence">Intelligence</option>
                  <option value="vitality">Vitality</option>
                  <option value="charisma">Charisma</option>
                  <option value="discipline">Discipline</option>
                </select>
                <input
                  type="number"
                  min="0"
                  value={entry.goldReward}
                  onChange={(event) => updateEntry(index, 'goldReward', event.target.value)}
                  className="bg-surface border-2 border-outline-variant px-3 py-2 font-headline focus:outline-none focus:border-primary"
                  aria-label="Gold reward"
                />
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row justify-between gap-3">
            <button
              type="button"
              onClick={addEntry}
              className="bg-surface-container-high border-2 border-outline-variant px-5 py-3 font-headline font-black uppercase text-sm hover:bg-surface-container-highest transition-colors"
            >
              Add another daily
            </button>
            <div className="flex flex-col sm:flex-row gap-3">
              {dailies.length > 0 && (
                <button
                  type="button"
                  onClick={closeForToday}
                  className="bg-surface-container border-2 border-outline-variant px-5 py-3 font-headline font-black uppercase text-sm hover:bg-surface-container-high transition-colors"
                >
                  Use existing plan
                </button>
              )}
              <button
                type="button"
                onClick={saveDailies}
                disabled={isSaving}
                className="bg-primary text-white px-6 py-3 font-headline font-black uppercase text-sm pixel-button-shadow hover:translate-x-1 hover:translate-y-1 active:translate-x-2 active:translate-y-2 transition-all disabled:opacity-60"
              >
                {isSaving ? 'Preparing...' : 'Begin the day'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyStartModal;
