import React, { useState } from 'react';
import { NEW_UZBEK_ALPHABET } from '../data/alphabetData';

export const AlphabetChart: React.FC = () => {
  const [copiedLetter, setCopiedLetter] = useState<string | null>(null);
  const [filterChangedOnly, setFilterChangedOnly] = useState(false);

  const visibleLetters = filterChangedOnly
    ? NEW_UZBEK_ALPHABET.filter((item) => item.isChanged)
    : NEW_UZBEK_ALPHABET;

  const handleCopyLetter = async (pair: string) => {
    try {
      await navigator.clipboard.writeText(pair);
    } catch {
      // ignore
    }
    setCopiedLetter(pair);
    window.setTimeout(() => setCopiedLetter(null), 1200);
  };

  return (
    <section id="jadval" className="scroll-mt-24 border-t border-slate-200 pt-14 dark:border-slate-800">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Yangi o‘zbek lotin alifbosi jadvali
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            2026-yil 21-oktyabrdagi O‘RQ-1184-sonli Qonun asosida tasdiqlangan 28 ta harf va 1 ta tutuq belgisi. Istalgan harf ustiga bosib nusxa olishingiz mumkin.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setFilterChangedOnly(false)}
            className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
              !filterChangedOnly
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Barcha 28 harf
          </button>
          <button
            type="button"
            onClick={() => setFilterChangedOnly(true)}
            className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
              filterChangedOnly
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Faqat yangilangan 4 harf
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-7">
        {visibleLetters.map((item) => {
          const pair = `${item.upper} ${item.lower}`;
          const isCopied = copiedLetter === pair;
          return (
            <button
              key={item.order}
              type="button"
              onClick={() => handleCopyLetter(pair)}
              className={`group flex flex-col justify-between rounded-xl border p-3.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                item.isChanged
                  ? 'border-blue-300 bg-blue-50/70 hover:border-blue-500 dark:border-blue-800 dark:bg-blue-950/35 dark:hover:border-blue-600'
                  : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-slate-400 dark:text-slate-500">
                <span className="font-mono-tabular">{String(item.order).padStart(2, '0')}</span>
                <span className={item.isChanged ? 'font-medium text-blue-700 dark:text-blue-400' : ''}>
                  {isCopied ? 'Nusxalandi' : item.isChanged ? 'Yangilandi' : ''}
                </span>
              </div>

              <div className="my-2.5 font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                {pair}
              </div>

              <div className="text-xs text-slate-500 dark:text-slate-400">
                {item.isChanged ? (
                  <span>
                    {item.oldEquivalent} → {item.exampleNew}
                  </span>
                ) : (
                  <span>{item.exampleNew}</span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2 text-slate-700 dark:text-slate-300">
          <span className="font-semibold text-slate-900 dark:text-slate-100">Qo‘shimcha belgi:</span>
          <span className="font-display text-lg font-semibold text-blue-700 dark:text-blue-400">’</span>
          <span>(Tutuq belgisi)</span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
          <span className="text-slate-500 dark:text-slate-400">Misol: ma’no, san’at, ta’lim, e’lon</span>
        </div>
        <button
          type="button"
          onClick={() => handleCopyLetter('’')}
          className="whitespace-nowrap shrink-0 rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          {copiedLetter === '’' ? 'Nusxalandi' : 'Tutuq belgisini nusxalash'}
        </button>
      </div>
    </section>
  );
};
