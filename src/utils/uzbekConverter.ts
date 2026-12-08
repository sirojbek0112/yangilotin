export type ConversionMode = 'old-to-new' | 'new-to-old' | 'cyrillic-to-new';

export type ChangeRule = 'o' | 'g' | 'sh' | 'ch' | 'tutuq' | 'cyr';

export interface TextSegment {
  text: string;
  changed: boolean;
  rule?: ChangeRule;
}

export interface ConversionStats {
  oCount: number;
  gCount: number;
  shCount: number;
  chCount: number;
  tutuqCount: number;
  cyrillicCount: number;
  totalChanges: number;
  inputChars: number;
  outputChars: number;
  inputWords: number;
  outputWords: number;
}

export interface ConversionOptions {
  preserveUrlsAndEmails: boolean;
  preserveCompoundExceptions: boolean;
  tutuqChar: '’' | 'ʼ';
}

export interface ConversionResult {
  output: string;
  segments: TextSegment[];
  stats: ConversionStats;
}

const APOSTROPHES = new Set([
  "'", // U+0027 ASCII apostrophe
  '’', // U+2019 right single quotation mark
  '‘', // U+2018 left single quotation mark
  'ʻ', // U+02BB modifier letter turned comma
  'ʼ', // U+02BC modifier letter apostrophe
  '`', // U+0060 grave accent
  '´', // U+00B4 acute accent
  'ʹ', // U+02B9 modifier letter prime
]);

const URL_OR_EMAIL_REGEX =
  /(https?:\/\/[^\s<>()]+|www\.[^\s<>()]+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g;

const COMPOUND_SH_EXCEPTIONS = new Set([
  'ishoq',
  'ashob',
  'mushaf',
  'masxaraboz',
]);

const CYRILLIC_VOWELS = new Set([
  'а',
  'е',
  'ё',
  'и',
  'о',
  'у',
  'э',
  'ю',
  'я',
  'ў',
  'А',
  'Е',
  'Ё',
  'И',
  'О',
  'У',
  'Э',
  'Ю',
  'Я',
  'Ў',
]);

const CYRILLIC_LETTERS = /[А-Яа-яЁёЎўҚқҒғҲҳ]/;

function isWordLetter(ch: string | undefined): boolean {
  if (!ch) return false;
  return /[A-Za-zÖöĞğŞşÇç]/.test(ch);
}

function isUpperCaseLetter(ch: string | undefined): boolean {
  if (!ch) return false;
  return /[A-ZÖĞŞÇА-ЯЁЎҚҒҲ]/.test(ch);
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function pushSegment(segments: TextSegment[], text: string, changed: boolean, rule?: ChangeRule) {
  if (!text) return;
  const last = segments[segments.length - 1];
  if (last && last.changed === changed && last.rule === rule) {
    last.text += text;
  } else {
    segments.push({ text, changed, rule });
  }
}

function isWordAllCapsAt(text: string, index: number): boolean {
  let start = index;
  while (start > 0 && isWordLetter(text[start - 1])) start--;
  let end = index;
  while (end < text.length && isWordLetter(text[end])) end++;
  const word = text.slice(start, end);
  const letters = word.replace(/[^A-Za-zÖöĞğŞşÇç]/g, '');
  return letters.length > 1 && letters === letters.toUpperCase();
}

function getLatinWordAt(text: string, index: number): { word: string; start: number; end: number } {
  let start = index;
  while (start > 0 && /[A-Za-z]/.test(text[start - 1])) start--;
  let end = index;
  while (end < text.length && /[A-Za-z]/.test(text[end])) end++;
  return { word: text.slice(start, end), start, end };
}

function convertOldToNewChunk(
  text: string,
  options: ConversionOptions,
  segments: TextSegment[],
  stats: ConversionStats
) {
  let i = 0;
  const len = text.length;

  while (i < len) {
    const ch = text[i];
    const next = text[i + 1];
    const next2 = text[i + 2];

    // 1. Handle s'h / S'h / s'H / S'H (e.g. Is'hoq, As'hob, mus'haf)
    if ((ch === 's' || ch === 'S') && next && APOSTROPHES.has(next) && (next2 === 'h' || next2 === 'H')) {
      pushSegment(segments, ch, false);
      const tutuqChanged = next !== options.tutuqChar;
      pushSegment(segments, options.tutuqChar, tutuqChanged, tutuqChanged ? 'tutuq' : undefined);
      if (tutuqChanged) stats.tutuqCount++;
      pushSegment(segments, next2, false);
      i += 3;
      continue;
    }

    // 2. Handle O' / o' -> Ö / ö
    if ((ch === 'o' || ch === 'O') && next && APOSTROPHES.has(next)) {
      const replacement = ch === 'O' ? 'Ö' : 'ö';
      pushSegment(segments, replacement, true, 'o');
      stats.oCount++;
      i += 2;
      continue;
    }

    // 3. Handle G' / g' -> Ğ / ğ
    if ((ch === 'g' || ch === 'G') && next && APOSTROPHES.has(next)) {
      const replacement = ch === 'G' ? 'Ğ' : 'ğ';
      pushSegment(segments, replacement, true, 'g');
      stats.gCount++;
      i += 2;
      continue;
    }

    // 4. Handle Sh / sh / SH -> Ş / ş (checking compound exceptions like ishoq, ashob, mushaf)
    if ((ch === 's' || ch === 'S') && (next === 'h' || next === 'H')) {
      let skipAsException = false;
      if (options.preserveCompoundExceptions) {
        const { word } = getLatinWordAt(text, i);
        if (COMPOUND_SH_EXCEPTIONS.has(word.toLowerCase())) {
          skipAsException = true;
        }
      }

      if (!skipAsException) {
        const replacement = ch === 'S' ? 'Ş' : 'ş';
        pushSegment(segments, replacement, true, 'sh');
        stats.shCount++;
        i += 2;
        continue;
      }
    }

    // 5. Handle Ch / ch / CH -> Ç / ç
    if ((ch === 'c' || ch === 'C') && (next === 'h' || next === 'H')) {
      const replacement = ch === 'C' ? 'Ç' : 'ç';
      pushSegment(segments, replacement, true, 'ch');
      stats.chCount++;
      i += 2;
      continue;
    }

    // 6. Normalize intra-word apostrophe (tutuq belgisi: ma'no, san'at, ta'lim)
    if (APOSTROPHES.has(ch) && isWordLetter(text[i - 1]) && isWordLetter(next)) {
      const changed = ch !== options.tutuqChar;
      pushSegment(segments, options.tutuqChar, changed, changed ? 'tutuq' : undefined);
      if (changed) stats.tutuqCount++;
      i += 1;
      continue;
    }

    pushSegment(segments, ch, false);
    i += 1;
  }
}

function convertNewToOldChunk(
  text: string,
  segments: TextSegment[],
  stats: ConversionStats
) {
  let i = 0;
  const len = text.length;

  while (i < len) {
    const ch = text[i];

    if (ch === 'Ö' || ch === 'ö') {
      const replacement = ch === 'Ö' ? 'O‘' : 'o‘';
      pushSegment(segments, replacement, true, 'o');
      stats.oCount++;
      i += 1;
      continue;
    }

    if (ch === 'Ğ' || ch === 'ğ') {
      const replacement = ch === 'Ğ' ? 'G‘' : 'g‘';
      pushSegment(segments, replacement, true, 'g');
      stats.gCount++;
      i += 1;
      continue;
    }

    if (ch === 'Ş' || ch === 'ş') {
      let replacement = 'sh';
      if (ch === 'Ş') {
        replacement = isWordAllCapsAt(text, i) ? 'SH' : 'Sh';
      }
      pushSegment(segments, replacement, true, 'sh');
      stats.shCount++;
      i += 1;
      continue;
    }

    if (ch === 'Ç' || ch === 'ç') {
      let replacement = 'ch';
      if (ch === 'Ç') {
        replacement = isWordAllCapsAt(text, i) ? 'CH' : 'Ch';
      }
      pushSegment(segments, replacement, true, 'ch');
      stats.chCount++;
      i += 1;
      continue;
    }

    pushSegment(segments, ch, false);
    i += 1;
  }
}

const CYR_SIMPLE_MAP: Record<string, string> = {
  А: 'A',
  а: 'a',
  Б: 'B',
  б: 'b',
  В: 'V',
  в: 'v',
  Г: 'G',
  г: 'g',
  Д: 'D',
  д: 'd',
  Ж: 'J',
  ж: 'j',
  З: 'Z',
  з: 'z',
  И: 'I',
  и: 'i',
  Й: 'Y',
  й: 'y',
  К: 'K',
  к: 'k',
  Л: 'L',
  л: 'l',
  М: 'M',
  м: 'm',
  Н: 'N',
  н: 'n',
  О: 'O',
  о: 'o',
  П: 'P',
  п: 'p',
  Р: 'R',
  р: 'r',
  С: 'S',
  с: 's',
  Т: 'T',
  т: 't',
  У: 'U',
  у: 'u',
  Ф: 'F',
  ф: 'f',
  Х: 'X',
  х: 'x',
  Э: 'E',
  э: 'e',
  Қ: 'Q',
  қ: 'q',
  Ҳ: 'H',
  ҳ: 'h',
};

function isCyrillicWordAllCaps(text: string, index: number): boolean {
  let start = index;
  while (start > 0 && CYRILLIC_LETTERS.test(text[start - 1])) start--;
  let end = index;
  while (end < text.length && CYRILLIC_LETTERS.test(text[end])) end++;
  const word = text.slice(start, end);
  return word.length > 1 && word === word.toUpperCase();
}

function convertCyrillicToNewChunk(
  text: string,
  options: ConversionOptions,
  segments: TextSegment[],
  stats: ConversionStats
) {
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const prev = text[i - 1];
    const next = text[i + 1];
    const allCaps = isCyrillicWordAllCaps(text, i);

    if (ch === 'Ў' || ch === 'ў') {
      pushSegment(segments, ch === 'Ў' ? 'Ö' : 'ö', true, 'o');
      stats.oCount++;
      stats.cyrillicCount++;
      continue;
    }

    if (ch === 'Ғ' || ch === 'ғ') {
      pushSegment(segments, ch === 'Ғ' ? 'Ğ' : 'ğ', true, 'g');
      stats.gCount++;
      stats.cyrillicCount++;
      continue;
    }

    if (ch === 'Ш' || ch === 'ш') {
      pushSegment(segments, ch === 'Ш' ? 'Ş' : 'ş', true, 'sh');
      stats.shCount++;
      stats.cyrillicCount++;
      continue;
    }

    if (ch === 'Ч' || ch === 'ч') {
      pushSegment(segments, ch === 'Ч' ? 'Ç' : 'ç', true, 'ch');
      stats.chCount++;
      stats.cyrillicCount++;
      continue;
    }

    if (ch === 'Ъ' || ch === 'ъ') {
      pushSegment(segments, options.tutuqChar, true, 'tutuq');
      stats.tutuqCount++;
      stats.cyrillicCount++;
      continue;
    }

    if (ch === 'Ь' || ch === 'ь') {
      stats.cyrillicCount++;
      continue;
    }

    if (ch === 'Е' || ch === 'е') {
      const isStartOrAfterVowel =
        !prev || !CYRILLIC_LETTERS.test(prev) || CYRILLIC_VOWELS.has(prev) || prev === 'ъ' || prev === 'ь' || prev === 'Ъ' || prev === 'Ь';
      let out = 'e';
      if (isStartOrAfterVowel) {
        out = ch === 'Е' ? (allCaps || isUpperCaseLetter(next) ? 'YE' : 'Ye') : 'ye';
      } else {
        out = ch === 'Е' ? 'E' : 'e';
      }
      pushSegment(segments, out, true, 'cyr');
      stats.cyrillicCount++;
      continue;
    }

    if (ch === 'Ё' || ch === 'ё') {
      const out = ch === 'Ё' ? (allCaps ? 'YO' : 'Yo') : 'yo';
      pushSegment(segments, out, true, 'cyr');
      stats.cyrillicCount++;
      continue;
    }

    if (ch === 'Ю' || ch === 'ю') {
      const out = ch === 'Ю' ? (allCaps ? 'YU' : 'Yu') : 'yu';
      pushSegment(segments, out, true, 'cyr');
      stats.cyrillicCount++;
      continue;
    }

    if (ch === 'Я' || ch === 'я') {
      const out = ch === 'Я' ? (allCaps ? 'YA' : 'Ya') : 'ya';
      pushSegment(segments, out, true, 'cyr');
      stats.cyrillicCount++;
      continue;
    }

    if (ch === 'Ц' || ch === 'ц') {
      const betweenVowels = prev && CYRILLIC_VOWELS.has(prev) && next && CYRILLIC_VOWELS.has(next);
      let out: string;
      if (betweenVowels) {
        out = ch === 'Ц' ? (allCaps ? 'TS' : 'Ts') : 'ts';
      } else {
        out = ch === 'Ц' ? 'S' : 's';
      }
      pushSegment(segments, out, true, 'cyr');
      stats.cyrillicCount++;
      continue;
    }

    if (CYR_SIMPLE_MAP[ch]) {
      pushSegment(segments, CYR_SIMPLE_MAP[ch], true, 'cyr');
      stats.cyrillicCount++;
      continue;
    }

    pushSegment(segments, ch, false);
  }
}

export function convertUzbekText(
  input: string,
  mode: ConversionMode,
  options: ConversionOptions = {
    preserveUrlsAndEmails: true,
    preserveCompoundExceptions: true,
    tutuqChar: '’',
  }
): ConversionResult {
  const segments: TextSegment[] = [];
  const stats: ConversionStats = {
    oCount: 0,
    gCount: 0,
    shCount: 0,
    chCount: 0,
    tutuqCount: 0,
    cyrillicCount: 0,
    totalChanges: 0,
    inputChars: input.length,
    outputChars: 0,
    inputWords: countWords(input),
    outputWords: 0,
  };

  if (!input) {
    return { output: '', segments: [], stats };
  }

  const processChunk = (chunk: string) => {
    if (mode === 'old-to-new') {
      convertOldToNewChunk(chunk, options, segments, stats);
    } else if (mode === 'new-to-old') {
      convertNewToOldChunk(chunk, segments, stats);
    } else {
      convertCyrillicToNewChunk(chunk, options, segments, stats);
    }
  };

  if (options.preserveUrlsAndEmails) {
    let lastIndex = 0;
    URL_OR_EMAIL_REGEX.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = URL_OR_EMAIL_REGEX.exec(input)) !== null) {
      if (match.index > lastIndex) {
        processChunk(input.slice(lastIndex, match.index));
      }
      pushSegment(segments, match[0], false);
      lastIndex = match.index + match[0].length;
    }
    if (lastIndex < input.length) {
      processChunk(input.slice(lastIndex));
    }
  } else {
    processChunk(input);
  }

  const output = segments.map((s) => s.text).join('');
  stats.outputChars = output.length;
  stats.outputWords = countWords(output);
  stats.totalChanges =
    mode === 'cyrillic-to-new'
      ? stats.cyrillicCount
      : stats.oCount + stats.gCount + stats.shCount + stats.chCount + stats.tutuqCount;

  return { output, segments, stats };
}
