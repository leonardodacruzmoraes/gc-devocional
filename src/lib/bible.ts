export const BIBLE_BOOKS: Record<string, { chapters: number; apiName: string; abbrev: string }> = {
  'Gênesis': { chapters: 50, apiName: 'genesis', abbrev: 'gn' },
  'Êxodo': { chapters: 40, apiName: 'exodus', abbrev: 'ex' },
  'Levítico': { chapters: 27, apiName: 'leviticus', abbrev: 'lv' },
  'Números': { chapters: 36, apiName: 'numbers', abbrev: 'nm' },
  'Deuteronômio': { chapters: 34, apiName: 'deuteronomy', abbrev: 'dt' },
  'Josué': { chapters: 24, apiName: 'joshua', abbrev: 'js' },
  'Juízes': { chapters: 21, apiName: 'judges', abbrev: 'jz' },
  'Rute': { chapters: 4, apiName: 'ruth', abbrev: 'rt' },
  '1 Samuel': { chapters: 31, apiName: '1samuel', abbrev: '1sm' },
  '2 Samuel': { chapters: 24, apiName: '2samuel', abbrev: '2sm' },
  '1 Reis': { chapters: 22, apiName: '1kings', abbrev: '1rs' },
  '2 Reis': { chapters: 25, apiName: '2kings', abbrev: '2rs' },
  '1 Crônicas': { chapters: 29, apiName: '1chronicles', abbrev: '1cr' },
  '2 Crônicas': { chapters: 36, apiName: '2chronicles', abbrev: '2cr' },
  'Esdras': { chapters: 10, apiName: 'ezra', abbrev: 'ed' },
  'Neemias': { chapters: 13, apiName: 'nehemiah', abbrev: 'ne' },
  'Ester': { chapters: 10, apiName: 'esther', abbrev: 'et' },
  'Jó': { chapters: 42, apiName: 'job', abbrev: 'job' },
  'Salmos': { chapters: 150, apiName: 'psalms', abbrev: 'sl' },
  'Provérbios': { chapters: 31, apiName: 'proverbs', abbrev: 'pv' },
  'Eclesiastes': { chapters: 12, apiName: 'ecclesiastes', abbrev: 'ec' },
  'Cânticos': { chapters: 8, apiName: 'songofsolomon', abbrev: 'ct' },
  'Isaías': { chapters: 66, apiName: 'isaiah', abbrev: 'is' },
  'Jeremias': { chapters: 52, apiName: 'jeremiah', abbrev: 'jr' },
  'Lamentações': { chapters: 5, apiName: 'lamentations', abbrev: 'lm' },
  'Ezequiel': { chapters: 48, apiName: 'ezekiel', abbrev: 'ez' },
  'Daniel': { chapters: 12, apiName: 'daniel', abbrev: 'dn' },
  'Oséias': { chapters: 14, apiName: 'hosea', abbrev: 'os' },
  'Joel': { chapters: 3, apiName: 'joel', abbrev: 'jl' },
  'Amós': { chapters: 9, apiName: 'amos', abbrev: 'am' },
  'Obadias': { chapters: 1, apiName: 'obadiah', abbrev: 'ob' },
  'Jonas': { chapters: 4, apiName: 'jonah', abbrev: 'jn' },
  'Miquéias': { chapters: 7, apiName: 'micah', abbrev: 'mq' },
  'Naum': { chapters: 3, apiName: 'nahum', abbrev: 'na' },
  'Habacuque': { chapters: 3, apiName: 'habakkuk', abbrev: 'hc' },
  'Sofonias': { chapters: 3, apiName: 'zephaniah', abbrev: 'sf' },
  'Ageu': { chapters: 2, apiName: 'haggai', abbrev: 'ag' },
  'Zacarias': { chapters: 14, apiName: 'zechariah', abbrev: 'zc' },
  'Malaquias': { chapters: 4, apiName: 'malachi', abbrev: 'ml' },
  'Mateus': { chapters: 28, apiName: 'matthew', abbrev: 'mt' },
  'Marcos': { chapters: 16, apiName: 'mark', abbrev: 'mc' },
  'Lucas': { chapters: 24, apiName: 'luke', abbrev: 'lc' },
  'João': { chapters: 21, apiName: 'john', abbrev: 'jo' },
  'Atos': { chapters: 28, apiName: 'acts', abbrev: 'at' },
  'Romanos': { chapters: 16, apiName: 'romans', abbrev: 'rm' },
  '1 Coríntios': { chapters: 16, apiName: '1corinthians', abbrev: '1co' },
  '2 Coríntios': { chapters: 13, apiName: '2corinthians', abbrev: '2co' },
  'Gálatas': { chapters: 6, apiName: 'galatians', abbrev: 'gl' },
  'Efésios': { chapters: 6, apiName: 'ephesians', abbrev: 'ef' },
  'Filipenses': { chapters: 4, apiName: 'philippians', abbrev: 'fp' },
  'Colossenses': { chapters: 4, apiName: 'colossians', abbrev: 'cl' },
  '1 Tessalonicenses': { chapters: 5, apiName: '1thessalonians', abbrev: '1ts' },
  '2 Tessalonicenses': { chapters: 3, apiName: '2thessalonians', abbrev: '2ts' },
  '1 Timóteo': { chapters: 6, apiName: '1timothy', abbrev: '1tm' },
  '2 Timóteo': { chapters: 4, apiName: '2timothy', abbrev: '2tm' },
  'Tito': { chapters: 3, apiName: 'titus', abbrev: 'tt' },
  'Filemom': { chapters: 1, apiName: 'philemon', abbrev: 'fm' },
  'Hebreus': { chapters: 13, apiName: 'hebrews', abbrev: 'hb' },
  'Tiago': { chapters: 5, apiName: 'james', abbrev: 'tg' },
  '1 Pedro': { chapters: 5, apiName: '1peter', abbrev: '1pe' },
  '2 Pedro': { chapters: 3, apiName: '2peter', abbrev: '2pe' },
  '1 João': { chapters: 5, apiName: '1john', abbrev: '1jo' },
  '2 João': { chapters: 1, apiName: '2john', abbrev: '2jo' },
  '3 João': { chapters: 1, apiName: '3john', abbrev: '3jo' },
  'Judas': { chapters: 1, apiName: 'jude', abbrev: 'jd' },
  'Apocalipse': { chapters: 22, apiName: 'revelation', abbrev: 'ap' },
}

export const BOOK_NAMES = Object.keys(BIBLE_BOOKS)

export interface ChapterRef {
  book: string
  chapter: number
}

// weekdays: array of day numbers (0=Dom, 1=Seg, 2=Ter, 3=Qua, 4=Qui, 5=Sex, 6=Sáb)
// Default: all weekdays [1,2,3,4,5] (Seg-Sex)
export function generateDailyReadings(
  books: string[],
  chaptersPerDay: number,
  month: number,
  year: number,
  weekdays?: number[]
): { date: string; chapters: ChapterRef[] }[] {
  const allowedDays = weekdays && weekdays.length > 0 ? weekdays : [1, 2, 3, 4, 5]

  // Collect all chapters in order
  const allChapters: ChapterRef[] = []
  for (const book of books) {
    const info = BIBLE_BOOKS[book]
    if (!info) continue
    for (let ch = 1; ch <= info.chapters; ch++) {
      allChapters.push({ book, chapter: ch })
    }
  }

  // Get number of days in month
  const daysInMonth = new Date(year, month, 0).getDate()

  // Collect only allowed days of the week
  const validDays: number[] = []
  for (let day = 1; day <= daysInMonth; day++) {
    const dayOfWeek = new Date(year, month - 1, day).getDay()
    if (allowedDays.includes(dayOfWeek)) {
      validDays.push(day)
    }
  }

  // Group chapters by valid days
  const readings: { date: string; chapters: ChapterRef[] }[] = []
  let chapterIndex = 0

  for (const day of validDays) {
    if (chapterIndex >= allChapters.length) break
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    const dayChapters: ChapterRef[] = []

    for (let i = 0; i < chaptersPerDay && chapterIndex < allChapters.length; i++) {
      dayChapters.push(allChapters[chapterIndex])
      chapterIndex++
    }

    if (dayChapters.length > 0) {
      readings.push({ date: dateStr, chapters: dayChapters })
    }
  }

  return readings
}

export function getBookAbbrev(bookName: string): string {
  return BIBLE_BOOKS[bookName]?.abbrev || bookName.toLowerCase().slice(0, 2)
}
