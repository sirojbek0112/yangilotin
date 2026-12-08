import React from 'react';
import { RULE_COMPARISONS } from '../data/alphabetData';

export const OrthographyRules: React.FC = () => {
  return (
    <section id="qoidalar" className="scroll-mt-24 border-t border-slate-200 pt-14 dark:border-slate-800">
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          Asosiy imlo o‘zgarishlari va qoidalar
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Eski lotin yozuvidan yangi alifboga o‘tishda «bir tovush — bir harf» tamoyili asosida quyidagi aniq o‘zgarishlar qo‘llaniladi.
        </p>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full min-w-[680px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
              <th className="px-4 py-3">Turi</th>
              <th className="px-4 py-3">Eski shakl</th>
              <th className="px-4 py-3">Yangi shakl</th>
              <th className="px-4 py-3">Eski misollar</th>
              <th className="px-4 py-3">Yangi misollar</th>
              <th className="px-4 py-3">Izoh</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {RULE_COMPARISONS.map((row) => (
              <tr
                key={row.oldForm}
                className="transition-colors duration-150 hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
              >
                <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{row.category}</td>
                <td className="px-4 py-3 font-mono-tabular font-medium text-slate-700 dark:text-slate-300">
                  {row.oldForm}
                </td>
                <td className="px-4 py-3 font-mono-tabular font-semibold text-blue-700 dark:text-blue-400">
                  {row.newForm}
                </td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{row.exampleOld}</td>
                <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                  {row.exampleNew}
                </td>
                <td className="px-4 py-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {row.note}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
