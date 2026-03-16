import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { BIBLE_BOOKS } from '@/lib/bible'

// Maps Portuguese book names to bible-api.com compatible names
const API_BOOK_MAP: Record<string, string> = {}
for (const [ptName, info] of Object.entries(BIBLE_BOOKS)) {
  API_BOOK_MAP[info.abbrev] = info.apiName
  API_BOOK_MAP[ptName.toLowerCase()] = info.apiName
}

export async function GET(
  _req: NextRequest,
  { params }: { params: { book: string; chapter: string } }
) {
  try {
    await requireAuth()
    const { book, chapter } = await params
    const decodedBook = decodeURIComponent(book).toLowerCase()

    // Try to resolve the book name
    const apiName = API_BOOK_MAP[decodedBook]
    if (!apiName) {
      return NextResponse.json(
        { error: 'Livro não encontrado', book: decodedBook },
        { status: 404 }
      )
    }

    // Fetch from bible-api.com (Almeida translation)
    const url = `https://bible-api.com/${apiName}+${chapter}?translation=almeida`
    const response = await fetch(url, { next: { revalidate: 86400 } })

    if (!response.ok) {
      // Fallback: try bolls.life API
      return await fetchFromBolls(decodedBook, chapter)
    }

    const data = await response.json()

    if (data.error) {
      return await fetchFromBolls(decodedBook, chapter)
    }

    // Format verses
    const verses = data.verses?.map((v: any) => ({
      verse: v.verse,
      text: v.text,
    })) || []

    return NextResponse.json({
      reference: data.reference || `${book} ${chapter}`,
      verses,
      translation: 'Almeida Revista e Corrigida',
    })
  } catch (e: any) {
    return NextResponse.json({ error: 'Erro ao buscar texto bíblico' }, { status: 500 })
  }
}

async function fetchFromBolls(book: string, chapter: string) {
  // Book ID mapping for bolls.life (standard order)
  const bookOrder = [
    'gênesis','êxodo','levítico','números','deuteronômio','josué','juízes','rute',
    '1 samuel','2 samuel','1 reis','2 reis','1 crônicas','2 crônicas','esdras','neemias',
    'ester','jó','salmos','provérbios','eclesiastes','cânticos','isaías','jeremias',
    'lamentações','ezequiel','daniel','oséias','joel','amós','obadias','jonas',
    'miquéias','naum','habacuque','sofonias','ageu','zacarias','malaquias',
    'mateus','marcos','lucas','joão','atos','romanos','1 coríntios','2 coríntios',
    'gálatas','efésios','filipenses','colossenses','1 tessalonicenses','2 tessalonicenses',
    '1 timóteo','2 timóteo','tito','filemom','hebreus','tiago','1 pedro','2 pedro',
    '1 joão','2 joão','3 joão','judas','apocalipse'
  ]
  const abbrevOrder = [
    'gn','ex','lv','nm','dt','js','jz','rt','1sm','2sm','1rs','2rs','1cr','2cr',
    'ed','ne','et','job','sl','pv','ec','ct','is','jr','lm','ez','dn','os','jl',
    'am','ob','jn','mq','na','hc','sf','ag','zc','ml','mt','mc','lc','jo','at',
    'rm','1co','2co','gl','ef','fp','cl','1ts','2ts','1tm','2tm','tt','fm','hb',
    'tg','1pe','2pe','1jo','2jo','3jo','jd','ap'
  ]

  let bookId = bookOrder.indexOf(book) + 1
  if (bookId === 0) {
    const abbrevIdx = abbrevOrder.indexOf(book)
    if (abbrevIdx >= 0) bookId = abbrevIdx + 1
  }

  if (bookId === 0) {
    return NextResponse.json({ error: 'Livro não encontrado' }, { status: 404 })
  }

  try {
    const url = `https://bolls.life/get-chapter/ARA/${bookId}/${chapter}/`
    const res = await fetch(url, { next: { revalidate: 86400 } })
    if (!res.ok) throw new Error('API indisponível')
    const data = await res.json()

    const verses = data.map((v: any) => ({
      verse: v.verse,
      text: v.text,
    }))

    return NextResponse.json({
      reference: `${book} ${chapter}`,
      verses,
      translation: 'Almeida Revista e Atualizada',
    })
  } catch {
    return NextResponse.json({
      error: 'Texto não disponível no momento. Leia em sua Bíblia física.',
      reference: `${book} ${chapter}`,
      verses: [],
    }, { status: 503 })
  }
}
