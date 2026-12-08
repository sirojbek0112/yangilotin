import { useEffect, useMemo, useRef, useState } from 'react';
import { AlphabetChart } from './components/AlphabetChart';
import { ConverterWorkspace } from './components/ConverterWorkspace';
import { HistoryItem, HistorySection } from './components/HistorySection';
import { OrthographyRules } from './components/OrthographyRules';
import { SAMPLE_TEXTS } from './data/alphabetData';
import {
  ConversionMode,
  ConversionOptions,
  convertUzbekText,
} from './utils/uzbekConverter';

const HISTORY_STORAGE_KEY = 'alifbo_uz_history_v1';
const THEME_STORAGE_KEY = 'alifbo_uz_theme_v1';

export default function App() {
  const [input, setInput] = useState<string>(SAMPLE_TEXTS[0].content);
  const [mode, setMode] = useState<ConversionMode>('old-to-new');
  const [options, setOptions] = useState<ConversionOptions>({
    preserveUrlsAndEmails: true,
    preserveCompoundExceptions: true,
    tutuqChar: '’',
  });
  const [savedJustNow, setSavedJustNow] = useState(false);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    } catch {
      return false;
    }
  });

  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // ignore
    }
  }, [history]);

  const result = useMemo(
    () => convertUzbekText(input, mode, options),
    [input, mode, options]
  );

  const handleSaveHistory = () => {
    if (!result.output.trim()) return;
    const newItem: HistoryItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      mode,
      input: input.trim(),
      output: result.output.trim(),
      changes: result.stats.totalChanges,
      createdAt: new Date().toISOString(),
    };
    setHistory((prev) => [newItem, ...prev.slice(0, 29)]);
    setSavedJustNow(true);
    window.setTimeout(() => setSavedJustNow(false), 1600);
  };

  const handleRestoreHistory = (item: HistoryItem) => {
    setMode(item.mode);
    setInput(item.input);
    document.getElementById('konverter')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDeleteHistory = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const handleHeaderUploadClick = () => {
    document.getElementById('konverter')?.scrollIntoView({ behavior: 'smooth' });
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Top Bar: strict 3-zone contract */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#konverter"
            className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-slate-100"
          >
            Alifbo
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="Asosiy menyu"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-400"
          >
            <a
              href="#konverter"
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-slate-900 hover:underline hover:underline-offset-4 dark:hover:text-slate-100"
            >
              Konverter
            </a>
            <a
              href="#jadval"
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-slate-900 hover:underline hover:underline-offset-4 dark:hover:text-slate-100"
            >
              Jadval
            </a>
            <a
              href="#qoidalar"
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-slate-900 hover:underline hover:underline-offset-4 dark:hover:text-slate-100"
            >
              Qoidalar
            </a>
            <a
              href="#tarix"
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-slate-900 hover:underline hover:underline-offset-4 dark:hover:text-slate-100"
            >
              Tarix
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleHeaderUploadClick}
              className="whitespace-nowrap shrink-0 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
            >
              Fayl yuklash
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-4 pt-8 pb-20 sm:px-6 sm:pt-10">
        {/* Compact Editorial Hero Header */}
        <div className="mb-8 max-w-3xl">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            O‘RQ-1184 · 2026-yilgi yangi o‘zbek lotin alifbosi · 28 harf va tutuq belgisi
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-balance text-slate-900 sm:text-4xl dark:text-slate-100">
            Eski lotin va kirill matnlarini yangi alifboga bir zumda o‘giring
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
            Matnni joylashtiring yoki .txt fayl tashlang — tizim O‘, G‘, Sh va Ch harflarini avtomatik ravishda Ö, Ğ, Ş va Ç shakllariga keltirib beradi.
          </p>
        </div>

        <div className="space-y-16">
          <ConverterWorkspace
            input={input}
            onInputChange={setInput}
            mode={mode}
            onModeChange={setMode}
            options={options}
            onOptionsChange={setOptions}
            result={result}
            onSaveHistory={handleSaveHistory}
            savedJustNow={savedJustNow}
            isDark={isDark}
            onToggleDark={() => setIsDark((v) => !v)}
            fileInputRef={fileInputRef}
          />

          <AlphabetChart />

          <OrthographyRules />

          <HistorySection
            items={history}
            onRestore={handleRestoreHistory}
            onDelete={handleDeleteHistory}
            onClearAll={handleClearHistory}
            onLoadSample={() => {
              setMode('old-to-new');
              setInput(SAMPLE_TEXTS[0].content);
              document.getElementById('konverter')?.scrollIntoView({ behavior: 'smooth' });
            }}
          />
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-slate-500 sm:px-6 dark:text-slate-400">
          <span>Alifbo — O‘zbek lotin alifbosi konverteri</span>
          <span>Barcha hisob-kitoblar brauzeringizning o‘zida bajariladi</span>
        </div>
      </footer>
    </div>
  );
}
