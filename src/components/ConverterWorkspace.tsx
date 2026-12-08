import React, { useRef, useState } from 'react';
import {
  ArrowLeftRight,
  BookmarkPlus,
  Check,
  ClipboardPaste,
  Copy,
  Download,
  FileUp,
  Moon,
  Sun,
  Trash2,
} from 'lucide-react';
import { SAMPLE_TEXTS } from '../data/alphabetData';
import {
  ConversionMode,
  ConversionOptions,
  ConversionResult,
} from '../utils/uzbekConverter';

interface ConverterWorkspaceProps {
  input: string;
  onInputChange: (val: string) => void;
  mode: ConversionMode;
  onModeChange: (mode: ConversionMode) => void;
  options: ConversionOptions;
  onOptionsChange: (opts: ConversionOptions) => void;
  result: ConversionResult;
  onSaveHistory: () => void;
  savedJustNow: boolean;
  isDark: boolean;
  onToggleDark: () => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
}

const SPECIAL_CHARS = ['Ö', 'ö', 'Ğ', 'ğ', 'Ş', 'ş', 'Ç', 'ç', '’'];

export const ConverterWorkspace: React.FC<ConverterWorkspaceProps> = ({
  input,
  onInputChange,
  mode,
  onModeChange,
  options,
  onOptionsChange,
  result,
  onSaveHistory,
  savedJustNow,
  isDark,
  onToggleDark,
  fileInputRef,
}) => {
  const [highlightChanges, setHighlightChanges] = useState(true);
  const [copied, setCopied] = useState(false);
  const [copiedChar, setCopiedChar] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [loadedFileName, setLoadedFileName] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleCopyOutput = async () => {
    if (!result.output) return;
    try {
      await navigator.clipboard.writeText(result.output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback copy via temporary textarea
      const el = document.createElement('textarea');
      el.value = result.output;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        onInputChange(text);
        setLoadedFileName(null);
        setFileError(null);
      }
    } catch {
      textareaRef.current?.focus();
    }
  };

  const handleDownloadTxt = () => {
    if (!result.output) return;
    const blob = new Blob([result.output], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const baseName = loadedFileName ? loadedFileName.replace(/\.[^.]+$/, '') : 'yangi-alifbo-matn';
    link.href = url;
    link.download = `${baseName}-yangi.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const readTextFile = (file: File) => {
    setFileError(null);
    const maxBytes = 2 * 1024 * 1024; // 2MB
    if (file.size > maxBytes) {
      setFileError('Fayl hajmi 2 MB dan oshmasligi kerak.');
      return;
    }
    const allowedExt = /\.(txt|md|csv|log|srt|json)$/i;
    if (!file.type.startsWith('text/') && !allowedExt.test(file.name)) {
      setFileError('Faqat matnli fayllar (.txt, .md, .csv, .srt) qo‘llab-quvvatlanadi.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onInputChange(reader.result);
        setLoadedFileName(file.name);
      }
    };
    reader.onerror = () => {
      setFileError('Faylni o‘qishda xatolik yuz berdi.');
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      readTextFile(file);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      readTextFile(file);
    }
    e.target.value = '';
  };

  const handleSwapMode = () => {
    if (mode === 'old-to-new') {
      if (result.output) onInputChange(result.output);
      onModeChange('new-to-old');
    } else if (mode === 'new-to-old') {
      if (result.output) onInputChange(result.output);
      onModeChange('old-to-new');
    } else {
      onModeChange('old-to-new');
    }
  };

  const handleInsertOrCopyChar = async (ch: string) => {
    if (mode === 'new-to-old' && textareaRef.current) {
      const el = textareaRef.current;
      const start = el.selectionStart ?? input.length;
      const end = el.selectionEnd ?? input.length;
      const nextVal = input.slice(0, start) + ch + input.slice(end);
      onInputChange(nextVal);
      window.requestAnimationFrame(() => {
        el.focus();
        el.setSelectionRange(start + ch.length, start + ch.length);
      });
    } else {
      try {
        await navigator.clipboard.writeText(ch);
      } catch {
        // ignore clipboard denial
      }
      setCopiedChar(ch);
      window.setTimeout(() => setCopiedChar(null), 1200);
    }
  };

  const inputTitle =
    mode === 'old-to-new'
      ? 'Eski lotin matni'
      : mode === 'new-to-old'
        ? 'Yangi lotin matni'
        : 'Kirill matni';

  const outputTitle = mode === 'new-to-old' ? 'Eski lotin alifbosi' : 'Yangi lotin alifbosi';

  return (
    <section id="konverter" className="scroll-mt-24">
      <input
        ref={fileInputRef}
        type="file"
        accept=".txt,.md,.csv,.log,.srt,.json,text/plain"
        onChange={handleFileInputChange}
        className="hidden"
        aria-label="Matn faylini yuklash"
      />

      {/* Workspace Control Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100/90 p-1 dark:border-slate-800 dark:bg-slate-900"
          role="tablist"
          aria-label="Konvertatsiya yo‘nalishi"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'old-to-new'}
            onClick={() => onModeChange('old-to-new')}
            className={`whitespace-nowrap shrink-0 rounded-md px-3.5 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              mode === 'old-to-new'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Eski lotin → Yangi lotin
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'new-to-old'}
            onClick={() => onModeChange('new-to-old')}
            className={`whitespace-nowrap shrink-0 rounded-md px-3.5 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              mode === 'new-to-old'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Yangi lotin → Eski lotin
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'cyrillic-to-new'}
            onClick={() => onModeChange('cyrillic-to-new')}
            className={`whitespace-nowrap shrink-0 rounded-md px-3.5 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              mode === 'cyrillic-to-new'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Kirill → Yangi lotin
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSwapMode}
            title="Yo‘nalishni almashtirish"
            className="inline-flex h-10 items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            <span>Almashtirish</span>
          </button>

          <button
            type="button"
            onClick={onToggleDark}
            aria-label={isDark ? 'Yorug‘ rejimga o‘tish' : 'Tungi rejimga o‘tish'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Main Dual-Pane Converter */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-stretch">
        {/* Left Pane: Input */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col rounded-xl border bg-white transition-colors duration-150 dark:bg-slate-900 ${
            isDragging
              ? 'border-blue-600 ring-2 ring-blue-600/20 dark:border-blue-500'
              : 'border-slate-200 dark:border-slate-800'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <span>{inputTitle}</span>
              {loadedFileName && (
                <>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                  <span className="max-w-[160px] truncate text-xs font-normal text-slate-500 dark:text-slate-400">
                    {loadedFileName}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePaste}
                className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md px-2.5 text-xs font-medium text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Joylashtirish</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md px-2.5 text-xs font-medium text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>.txt yuklash</span>
              </button>
              {input && (
                <button
                  type="button"
                  onClick={() => {
                    onInputChange('');
                    setLoadedFileName(null);
                    setFileError(null);
                  }}
                  className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md px-2.5 text-xs font-medium text-slate-600 transition-colors duration-150 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-slate-400 dark:hover:bg-red-950/40 dark:hover:text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tozalash</span>
                </button>
              )}
            </div>
          </div>

          <div className="relative flex-1 p-4">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => {
                onInputChange(e.target.value);
                if (fileError) setFileError(null);
              }}
              placeholder="Eski lotin yoki kirill matnini shu yerga yozing, joylashtiring yoki .txt faylni tashlang..."
              aria-label={inputTitle}
              spellCheck={false}
              className="h-full min-h-[280px] w-full resize-none bg-transparent text-[15px] leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
            />

            {isDragging && (
              <div className="pointer-events-none absolute inset-3 flex items-center justify-center rounded-lg border border-dashed border-blue-600 bg-blue-50/90 text-sm font-medium text-blue-800 dark:border-blue-400 dark:bg-slate-900/95 dark:text-blue-200">
                Matn faylini (.txt, .md, .csv) shu yerga tashlang
              </div>
            )}
          </div>

          {fileError && (
            <div className="border-t border-red-200 bg-red-50 px-4 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
              {fileError}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-4 py-2.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <div className="flex items-center gap-2 font-mono-tabular">
              <span>{result.stats.inputChars.toLocaleString('uz-UZ')} belgi</span>
              <span aria-hidden="true">·</span>
              <span>{result.stats.inputWords.toLocaleString('uz-UZ')} so‘z</span>
            </div>

            <div className="flex flex-wrap items-center gap-1">
              <span className="mr-1 text-slate-400 dark:text-slate-500">Namunalar:</span>
              {SAMPLE_TEXTS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => {
                    onModeChange(sample.mode);
                    onInputChange(sample.content);
                    setLoadedFileName(null);
                    setFileError(null);
                  }}
                  className="whitespace-nowrap shrink-0 rounded px-2 py-1 text-xs font-medium text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Pane: Output */}
        <div className="flex flex-col rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <span>{outputTitle}</span>
              {result.stats.totalChanges > 0 && (
                <>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                  <span className="font-mono-tabular text-xs font-medium text-blue-700 dark:text-blue-400">
                    {result.stats.totalChanges} ta o‘zgarish
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onSaveHistory}
                disabled={!result.output}
                className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md px-2.5 text-xs font-medium text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                {savedJustNow ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                ) : (
                  <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{savedJustNow ? 'Saqlandi' : 'Saqlash'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadTxt}
                disabled={!result.output}
                className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md px-2.5 text-xs font-medium text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Yuklab olish</span>
              </button>

              <button
                type="button"
                onClick={handleCopyOutput}
                disabled={!result.output}
                className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-blue-700 px-3 text-xs font-medium text-white transition-colors duration-150 hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copied ? 'Nusxalandi' : 'Nusxalash'}</span>
              </button>
            </div>
          </div>

          <div className="flex-1 p-4">
            {!result.output ? (
              <div className="flex h-full min-h-[280px] items-center justify-center text-center text-sm text-slate-400 dark:text-slate-500">
                Yangi alifbodagi natija shu yerda bir zumda hosil bo‘ladi
              </div>
            ) : highlightChanges ? (
              <div
                aria-live="polite"
                className="min-h-[280px] whitespace-pre-wrap break-words text-[15px] leading-relaxed text-slate-900 selection:bg-blue-200 dark:text-slate-100 dark:selection:bg-blue-800"
              >
                {result.segments.map((seg, idx) =>
                  seg.changed ? (
                    <mark
                      key={idx}
                      className="rounded-xs bg-blue-100 px-0.5 font-medium text-blue-900 dark:bg-blue-950 dark:text-blue-200"
                    >
                      {seg.text}
                    </mark>
                  ) : (
                    <span key={idx}>{seg.text}</span>
                  )
                )}
              </div>
            ) : (
              <textarea
                readOnly
                value={result.output}
                aria-label={outputTitle}
                className="h-full min-h-[280px] w-full resize-none bg-transparent text-[15px] leading-relaxed text-slate-900 focus:outline-none dark:text-slate-100"
              />
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-4 py-2.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <div className="flex items-center gap-2 font-mono-tabular">
              <span>{result.stats.outputChars.toLocaleString('uz-UZ')} belgi</span>
              <span aria-hidden="true">·</span>
              <span>{result.stats.outputWords.toLocaleString('uz-UZ')} so‘z</span>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 select-none">
              <input
                type="checkbox"
                checked={highlightChanges}
                onChange={(e) => setHighlightChanges(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 text-blue-700 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-800"
              />
              <span>O‘zgarishlarni ajratib ko‘rsatish</span>
            </label>
          </div>
        </div>
      </div>

      {/* Special Characters & Conversion Settings Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            {mode === 'new-to-old' ? 'Matnga kiritish:' : 'Yangi harflardan nusxa olish:'}
          </span>
          {SPECIAL_CHARS.map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => handleInsertOrCopyChar(ch)}
              className="inline-flex h-8 min-w-[34px] items-center justify-center rounded-md border border-slate-200 bg-slate-50 px-2 text-sm font-semibold text-slate-800 transition-colors duration-150 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-blue-500 dark:hover:bg-blue-950 dark:hover:text-blue-200"
            >
              {copiedChar === ch ? '✓' : ch}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
          <label className="inline-flex cursor-pointer items-center gap-2 select-none">
            <input
              type="checkbox"
              checked={options.preserveUrlsAndEmails}
              onChange={(e) =>
                onOptionsChange({ ...options, preserveUrlsAndEmails: e.target.checked })
              }
              className="h-3.5 w-3.5 rounded border-slate-300 text-blue-700 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-800"
            />
            <span>Havola va email’larni saqlash</span>
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2 select-none">
            <input
              type="checkbox"
              checked={options.preserveCompoundExceptions}
              onChange={(e) =>
                onOptionsChange({ ...options, preserveCompoundExceptions: e.target.checked })
              }
              className="h-3.5 w-3.5 rounded border-slate-300 text-blue-700 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-800"
            />
            <span>Is’hoq / As’hob istisnolari</span>
          </label>
        </div>
      </div>

      {/* 4-Column Character Transformation Counter Strip */}
      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {mode === 'new-to-old' ? 'Ö → O‘ almashtirildi' : 'O‘ → Ö almashtirildi'}
          </div>
          <div className="mt-1 font-mono-tabular text-2xl font-semibold text-slate-900 dark:text-slate-100">
            {result.stats.oCount}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {mode === 'new-to-old' ? 'Ğ → G‘ almashtirildi' : 'G‘ → Ğ almashtirildi'}
          </div>
          <div className="mt-1 font-mono-tabular text-2xl font-semibold text-slate-900 dark:text-slate-100">
            {result.stats.gCount}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {mode === 'new-to-old' ? 'Ş → Sh almashtirildi' : 'Sh → Ş almashtirildi'}
          </div>
          <div className="mt-1 font-mono-tabular text-2xl font-semibold text-slate-900 dark:text-slate-100">
            {result.stats.shCount}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {mode === 'new-to-old' ? 'Ç → Ch almashtirildi' : 'Ch → Ç almashtirildi'}
          </div>
          <div className="mt-1 font-mono-tabular text-2xl font-semibold text-slate-900 dark:text-slate-100">
            {result.stats.chCount}
          </div>
        </div>
      </div>
    </section>
  );
};
