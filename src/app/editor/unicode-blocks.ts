/**
 * Zestawy znaków dostępne w oknie „Symbole” edytora.
 * Zakresy odpowiadają oficjalnym blokom Unicode (https://www.unicode.org/charts/).
 */

export interface UnicodeBlock {
  /** Unikalny identyfikator zestawu (wartość w liście wyboru). */
  id: string;
  label: string;
  /** Zakresy punktów kodowych [od, do] (włącznie). */
  ranges: [number, number][];
  /** Nie dopisuj zakresu szesnastkowego do etykiety (zestawy składane ręcznie). */
  curated?: boolean;
}

export interface UnicodeGroup {
  label: string;
  blocks: UnicodeBlock[];
}

export interface SymbolItem {
  /** Podpowiedź (kod znaku, np. „U+0105”). */
  text: string;
  /** Znak wstawiany do edytora. */
  value: string;
  /** Postać znaku wyświetlana w tabeli (HTML). */
  icon: string;
}

const block = (id: string, label: string, from: number, to: number): UnicodeBlock => ({
  id,
  label,
  ranges: [[from, to]],
});

const single = (...codes: number[]): [number, number][] =>
  codes.map((code) => [code, code]);

export const UNICODE_GROUPS: UnicodeGroup[] = [
  {
    label: 'Najczęściej używane',
    blocks: [
      {
        id: 'common-math',
        label: 'Symbole matematyczne (podstawowe)',
        curated: true,
        ranges: single(
          0x00b1, 0x00d7, 0x00f7, 0x2212, 0x2260, 0x2264, 0x2265, 0x2248,
          0x221a, 0x221e, 0x2213, 0x22c5, 0x2219, 0x2215, 0x2261, 0x2262,
          0x2243, 0x2245, 0x223c, 0x221d, 0x226a, 0x226b, 0x221b, 0x221c,
          0x2211, 0x220f, 0x222b, 0x2202, 0x2206, 0x2207, 0x00b0, 0x2032,
          0x2033, 0x2030, 0x2031, 0x00b5, 0x03c0, 0x2220, 0x22a5, 0x2225,
          0x2208, 0x2209, 0x220b, 0x2205, 0x2229, 0x222a, 0x2282, 0x2283,
          0x2286, 0x2287, 0x2200, 0x2203, 0x2204, 0x00ac, 0x2227, 0x2228,
          0x2234, 0x2235, 0x2192, 0x2190, 0x2194, 0x21d2, 0x21d4
        ),
      },
      {
        id: 'common-fractions',
        label: 'Ułamki',
        curated: true,
        ranges: [
          [0x00bc, 0x00be],
          [0x2150, 0x215f],
          [0x2189, 0x2189],
          [0x2044, 0x2044],
        ],
      },
      {
        id: 'common-scripts',
        label: 'Indeksy górne i dolne',
        curated: true,
        ranges: [
          [0x2070, 0x2070],
          [0x00b9, 0x00b9],
          [0x00b2, 0x00b3],
          [0x2074, 0x209f],
          [0x2071, 0x2071],
          [0x00aa, 0x00aa],
          [0x00ba, 0x00ba],
        ],
      },
    ],
  },
  {
    // Zestawy przeniesione z wbudowanego okna „Znak specjalny” (wtyczka charmap)
    // – tylko te, których odpowiedników nie było wśród zestawów poniżej.
    label: 'Znaki specjalne',
    blocks: [
      {
        id: 'special-currency',
        label: 'Waluty',
        curated: true,
        ranges: [
          ...single(0x0024, 0x00a2, 0x20ac, 0x00a3, 0x00a5, 0x00a4),
          [0x20a0, 0x20bd],
          ...single(0x5186, 0x5143, 0x5713, 0x5706),
        ],
      },
      {
        id: 'special-text',
        label: 'Tekst (©, ®, ™, §, ¶…)',
        curated: true,
        ranges: single(
          0x00a9, 0x00ae, 0x2122, 0x2030, 0x00b5, 0x00b7, 0x2022, 0x2026,
          0x2032, 0x2033, 0x00a7, 0x00b6, 0x00df
        ),
      },
      {
        id: 'special-quotations',
        label: 'Cudzysłowy i znaki typograficzne',
        curated: true,
        ranges: single(
          0x2039, 0x203a, 0x00ab, 0x00bb, 0x2018, 0x2019, 0x201c, 0x201d,
          0x201a, 0x201e, 0x003c, 0x003e, 0x2264, 0x2265, 0x2013, 0x2014,
          0x00af, 0x203e, 0x00a4, 0x00a6, 0x00a8, 0x00a1, 0x00bf, 0x02c6,
          0x02dc, 0x00b0, 0x2212, 0x00b1, 0x00f7, 0x2044, 0x00d7, 0x00b9,
          0x00b2, 0x00b3, 0x00bc, 0x00bd, 0x00be
        ),
      },
    ],
  },
  {
    label: 'Alfabet łaciński',
    blocks: [
      block('latin-1', 'Uzupełnienie Latin-1', 0x00a0, 0x00ff),
      block('latin-ext-a', 'Rozszerzony łaciński A', 0x0100, 0x017f),
      block('latin-ext-b', 'Rozszerzony łaciński B', 0x0180, 0x024f),
      block('latin-ext-additional', 'Rozszerzony łaciński dodatkowy', 0x1e00, 0x1eff),
      block('latin-ext-c', 'Rozszerzony łaciński C', 0x2c60, 0x2c7f),
      block('latin-ext-d', 'Rozszerzony łaciński D', 0xa720, 0xa7ff),
      block('latin-ext-e', 'Rozszerzony łaciński E', 0xab30, 0xab6f),
      block('latin-ext-f', 'Rozszerzony łaciński F', 0x10780, 0x107bf),
      block('latin-ext-g', 'Rozszerzony łaciński G', 0x1df00, 0x1dfff),
      block('ipa', 'Rozszerzenia IPA', 0x0250, 0x02af),
      block('phonetic-ext', 'Rozszerzenia fonetyczne', 0x1d00, 0x1d7f),
      block('phonetic-ext-sup', 'Rozszerzenia fonetyczne – uzupełnienie', 0x1d80, 0x1dbf),
      block('spacing-modifiers', 'Litery modyfikujące odstępowe', 0x02b0, 0x02ff),
      block('alphabetic-pf', 'Ligatury i formy prezentacyjne', 0xfb00, 0xfb4f),
    ],
  },
  {
    label: 'Znaki diakrytyczne składane',
    blocks: [
      block('combining', 'Składane znaki diakrytyczne', 0x0300, 0x036f),
      block('combining-ext', 'Składane znaki diakrytyczne – rozszerzenie', 0x1ab0, 0x1aff),
      block('combining-sup', 'Składane znaki diakrytyczne – uzupełnienie', 0x1dc0, 0x1dff),
      block('combining-symbols', 'Składane znaki diakrytyczne dla symboli', 0x20d0, 0x20ff),
      block('combining-half', 'Składane półznaki', 0xfe20, 0xfe2f),
    ],
  },
  {
    label: 'Greka',
    blocks: [
      block('greek', 'Grecki i koptyjski', 0x0370, 0x03ff),
      block('greek-ext', 'Grecki rozszerzony (politoniczny)', 0x1f00, 0x1fff),
      block('coptic', 'Koptyjski', 0x2c80, 0x2cff),
      block('greek-numbers', 'Starożytne liczby greckie', 0x10140, 0x1018f),
    ],
  },
  {
    label: 'Cyrylica i głagolica',
    blocks: [
      block('cyrillic', 'Cyrylica', 0x0400, 0x04ff),
      block('cyrillic-sup', 'Cyrylica – uzupełnienie', 0x0500, 0x052f),
      block('cyrillic-ext-a', 'Cyrylica rozszerzona A', 0x2de0, 0x2dff),
      block('cyrillic-ext-b', 'Cyrylica rozszerzona B', 0xa640, 0xa69f),
      block('cyrillic-ext-c', 'Cyrylica rozszerzona C', 0x1c80, 0x1c8f),
      block('cyrillic-ext-d', 'Cyrylica rozszerzona D', 0x1e030, 0x1e08f),
      block('glagolitic', 'Głagolica', 0x2c00, 0x2c5f),
      block('glagolitic-sup', 'Głagolica – uzupełnienie', 0x1e000, 0x1e02f),
    ],
  },
  {
    label: 'Alfabet hebrajski',
    blocks: [
      block('hebrew', 'Hebrajski', 0x0590, 0x05ff),
      block('hebrew-pf', 'Hebrajski – formy prezentacyjne', 0xfb1d, 0xfb4f),
    ],
  },
  {
    label: 'Inne pisma europejskie',
    blocks: [
      block('armenian', 'Ormiański', 0x0530, 0x058f),
      block('georgian', 'Gruziński', 0x10a0, 0x10ff),
      block('georgian-ext', 'Gruziński rozszerzony (mtawruli)', 0x1c90, 0x1cbf),
      block('georgian-sup', 'Gruziński – uzupełnienie (nuschuri)', 0x2d00, 0x2d2f),
      block('runic', 'Runy', 0x16a0, 0x16ff),
      block('ogham', 'Ogam', 0x1680, 0x169f),
      block('gothic', 'Gocki', 0x10330, 0x1034f),
      block('old-italic', 'Pisma staroitalskie', 0x10300, 0x1032f),
      block('old-permic', 'Staropermski', 0x10350, 0x1037f),
      block('old-hungarian', 'Starowęgierski (rowasz)', 0x10c80, 0x10cff),
      block('elbasan', 'Elbasański', 0x10500, 0x1052f),
      block('caucasian-albanian', 'Albański kaukaski', 0x10530, 0x1056f),
      block('vithkuqi', 'Vithkuqi', 0x10570, 0x105bf),
      block('todhri', 'Todhri', 0x105c0, 0x105ff),
      block('shavian', 'Alfabet Shawa', 0x10450, 0x1047f),
      block('linear-a', 'Pismo linearne A', 0x10600, 0x1077f),
      block('linear-b-syllabary', 'Pismo linearne B – sylabariusz', 0x10000, 0x1007f),
      block('linear-b-ideograms', 'Pismo linearne B – ideogramy', 0x10080, 0x100ff),
      block('cypriot', 'Sylabariusz cypryjski', 0x10800, 0x1083f),
      block('cypro-minoan', 'Pismo cypryjsko-minojskie', 0x12f90, 0x12fff),
      block('phaistos', 'Dysk z Fajstos', 0x101d0, 0x101ff),
    ],
  },
  {
    label: 'Matematyka',
    blocks: [
      block('math-operators', 'Operatory matematyczne', 0x2200, 0x22ff),
      block('math-operators-sup', 'Operatory matematyczne – uzupełnienie', 0x2a00, 0x2aff),
      block('math-misc-a', 'Różne symbole matematyczne A', 0x27c0, 0x27ef),
      block('math-misc-b', 'Różne symbole matematyczne B', 0x2980, 0x29ff),
      block('number-forms', 'Formy liczbowe (ułamki, cyfry rzymskie)', 0x2150, 0x218f),
      block('super-sub', 'Indeksy górne i dolne', 0x2070, 0x209f),
      block('math-alphanumeric', 'Matematyczne symbole alfanumeryczne', 0x1d400, 0x1d7ff),
      block('letterlike', 'Symbole literopodobne', 0x2100, 0x214f),
      block('arrows', 'Strzałki', 0x2190, 0x21ff),
      block('arrows-sup-a', 'Strzałki – uzupełnienie A', 0x27f0, 0x27ff),
      block('arrows-sup-b', 'Strzałki – uzupełnienie B', 0x2900, 0x297f),
      block('misc-symbols-arrows', 'Różne symbole i strzałki', 0x2b00, 0x2bff),
      block('misc-technical', 'Różne symbole techniczne', 0x2300, 0x23ff),
      block('geometric', 'Kształty geometryczne', 0x25a0, 0x25ff),
    ],
  },
  {
    label: 'Interpunkcja i inne symbole',
    blocks: [
      block('general-punctuation', 'Interpunkcja ogólna', 0x2000, 0x206f),
      block('punctuation-sup', 'Interpunkcja – uzupełnienie', 0x2e00, 0x2e7f),
      block('currency', 'Symbole walut', 0x20a0, 0x20cf),
      block('misc-symbols', 'Różne symbole', 0x2600, 0x26ff),
    ],
  },
];

/**
 * Punkty kodowe pomijane w tabeli: nieprzypisane, sterujące, formatujące,
 * surogaty, prywatnego użytku oraz odstępy (niewidoczne w siatce).
 */
const NOT_DISPLAYABLE = /[\p{Cn}\p{Cc}\p{Cf}\p{Cs}\p{Co}\p{Z}]/u;
const COMBINING_MARK = /\p{M}/u;
const HEBREW = /\p{Script=Hebrew}/u;
/** Kółko przerywane – nośnik, na którym pokazywany jest znak składany. */
const DOTTED_CIRCLE = '◌';

/**
 * Postać znaku w tabeli. Znaki składane pokazujemy na kółku przerywanym,
 * a do tekstu wstawiany jest sam znak. Przy znakach hebrajskich Chrome gubi
 * kółko stojące bezpośrednio przed znakiem, więc trafia ono do osobnego
 * elementu pozycjonowanego w CSS (klasa symbol-mark).
 */
const displayForm = (char: string): string => {
  if (!COMBINING_MARK.test(char)) {
    return char;
  }
  return HEBREW.test(char)
    ? `<span class="symbol-mark"><span class="symbol-mark__carrier">${DOTTED_CIRCLE}</span>\u00A0${char}</span>`
    : DOTTED_CIRCLE + char;
};

const hex = (code: number): string =>
  code.toString(16).toUpperCase().padStart(4, '0');

const itemsCache = new Map<string, SymbolItem[]>();

/**
 * Angielskie nazwy znaków z wtyczki charmap (np. „copyright sign”) – używane
 * w podpowiedziach i w wyszukiwarce. Ustawiane po inicjalizacji edytora.
 */
let charNames = new Map<number, string>();

export const setCharNames = (names: Map<number, string>): void => {
  charNames = names;
  itemsCache.clear();
};

const findBlock = (id: string): UnicodeBlock | undefined => {
  for (const group of UNICODE_GROUPS) {
    const found = group.blocks.find((b) => b.id === id);
    if (found) {
      return found;
    }
  }
  return undefined;
};

/** Znaki danego zestawu (tylko punkty kodowe faktycznie przypisane w Unicode). */
export const getSymbolItems = (blockId: string): SymbolItem[] => {
  const cached = itemsCache.get(blockId);
  if (cached) {
    return cached;
  }

  const items: SymbolItem[] = [];
  for (const [from, to] of findBlock(blockId)?.ranges ?? []) {
    for (let code = from; code <= to; code++) {
      const char = String.fromCodePoint(code);
      if (NOT_DISPLAYABLE.test(char)) {
        continue;
      }
      const name = charNames.get(code);
      items.push({
        text: name ? `U+${hex(code)} – ${name}` : `U+${hex(code)}`,
        value: char,
        icon: displayForm(char),
      });
    }
  }

  itemsCache.set(blockId, items);
  return items;
};

const blockLabel = (b: UnicodeBlock): string =>
  b.curated
    ? b.label
    : `${b.label} (${hex(b.ranges[0][0])}–${hex(b.ranges[0][1])})`;

export interface ListItem {
  text: string;
  value: string;
}

/**
 * Zestawy z danej grupy, które przeglądarka potrafi wyświetlić (bloki
 * z nowszej wersji Unicode niż znana przeglądarce są pomijane).
 */
const availableBlocks = (group: UnicodeGroup): UnicodeBlock[] =>
  group.blocks.filter((b) => getSymbolItems(b.id).length > 0);

/** Pozycje listy „Kategoria” (wartością jest indeks grupy). */
export const getGroupListItems = (): ListItem[] =>
  UNICODE_GROUPS.map((group, index) => ({
    text: group.label,
    value: String(index),
  })).filter((item) => availableBlocks(UNICODE_GROUPS[+item.value]).length > 0);

/** Pozycje listy „Zestaw znaków” dla wybranej kategorii. */
export const getBlockListItems = (groupValue: string): ListItem[] =>
  availableBlocks(UNICODE_GROUPS[+groupValue]).map((b) => ({
    text: blockLabel(b),
    value: b.id,
  }));

/** Kategoria, do której należy zestaw. */
export const getGroupOfBlock = (blockId: string): string =>
  String(
    Math.max(
      0,
      UNICODE_GROUPS.findIndex((g) => g.blocks.some((b) => b.id === blockId))
    )
  );

const SEARCH_LIMIT = 400;

/**
 * Wyszukiwanie we wszystkich zestawach: po samym znaku, kodzie (np. „U+00A9”,
 * „00a9”) albo angielskiej nazwie znaku (np. „copyright”).
 */
export const searchSymbols = (query: string): SymbolItem[] => {
  const q = query.trim().toLowerCase();
  if (!q) {
    return [];
  }
  const codeQuery = q.replace(/^u\+/, '');
  const isCode = /^[0-9a-f]{2,6}$/.test(codeQuery);

  const seen = new Set<string>();
  const results: SymbolItem[] = [];
  for (const group of UNICODE_GROUPS) {
    for (const b of availableBlocks(group)) {
      for (const item of getSymbolItems(b.id)) {
        if (seen.has(item.value)) {
          continue;
        }
        const code = item.value.codePointAt(0)!;
        const matches =
          item.value.toLowerCase() === q ||
          (isCode && hex(code).toLowerCase().startsWith(codeQuery)) ||
          (q.length > 1 && !!charNames.get(code)?.toLowerCase().includes(q));
        if (matches) {
          seen.add(item.value);
          results.push(item);
          if (results.length >= SEARCH_LIMIT) {
            return results;
          }
        }
      }
    }
  }
  return results;
};
