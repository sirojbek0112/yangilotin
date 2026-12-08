import React, { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw, Search, Trash2 } from 'lucide-react';
import { ConversionMode } from '../utils/uzbekConverter';

export interface HistoryItem {
  id: string;
  mode: ConversionMode;
  input: string;
  output: string;
  changes: number;
  createdAt: string;
}

interface HistorySectionProps {
  items: HistoryItem[];
  onRestore: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onLoadSample: () => void;
}

function getModeLabel(mode: ConversionMode): string {
  if (mode === 'old-to-new') return 'Eski lotin → Yangi lotin';
  if (mode === 'new-to-old') return 'Yangi lotin → Eski lotin';
  return 'Kirill → Yangi lotin';
}

function formatDateUz(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString('uz-UZ', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export const HistorySection: React.FC<HistorySectionProps> = ({
  items,
  onRestore,
  onDelete,
  onClearAll,
  onLoadSample,
}) => {
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.input.toLowerCase().includes(q) || item.output.toLowerCase().includes(q)
    );
  }, [items, query]);

  const handleCopy = async (item: HistoryItem) => {
    try {
      await navigator.clipboard.writeText(item.output);
    } catch {
      // ignore
    }
    setCopiedId(item.id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <section id="tarix" className="scroll-mt-24 border-t border-slate-200 pt-14 dark:border-slate-800">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Saqlangan matnlar tarixi
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            O‘zingiz saqlagan matnlar brauzeringizda xavfsiz saqlanadi va istalgan payt qayta yuklanishi mumkin.
          </p>
        </div>

        {items.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tarixdan qidirish..."
                aria-label="Tarixdan qidirish"
                className="h-9 rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition-colors duration-150 hover:border-red-200 hover:bg-red-50 hover:text-red-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-red-900/60 dark:hover:bg-red-950/40 dark:hover:text-red-300"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tarixni tozalash</span>
            </button>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
            Hozircha saqlangan matnlar yo‘q
          </p>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Konverter oynasida matnni o‘girganingizdan so‘ng «Saqlash» tugmasini bossangiz, natijalar shu ro‘yxatga qo‘shiladi.
          </p>
          <button
            type="button"
            onClick={onLoadSample}
            className="mt-4 inline-flex h-9 items-center rounded-lg bg-slate-900 px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
          >
            Namuna matnni sinab ko‘rish
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white px-6 py-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          Qidiruv bo‘yicha mos natija topilmadi.
        </div>
      ) : (
        <div className="mt-6 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {getModeLabel(item.mode)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{item.changes} ta o‘zgarish</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{formatDateUz(item.createdAt)}</span>
                </div>
                <p className="mt-1.5 truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                  {item.output}
                </p>
                <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                  Asli: {item.input}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onRestore(item)}
                  className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ochish</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(item)}
                  className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  {copiedId === item.id ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{copiedId === item.id ? 'Nusxalandi' : 'Nusxa'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  aria-label="Ushbu yozuvni o‘chirish"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition-colors duration-150 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
