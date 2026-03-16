import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { getDb } from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth()
    const { dailyReadingId } = await req.json()

    if (!dailyReadingId) {
      return NextResponse.json({ error: 'ID da leitura é obrigatório' }, { status: 400 })
    }

    const db = await getDb()

    // Check if already completed
    const existing = db.prepare(
      'SELECT id FROM completions WHERE user_id = ? AND daily_reading_id = ?'
    ).get(user.id, dailyReadingId)

    if (existing) {
      return NextResponse.json({ error: 'Devocional já concluído' }, { status: 409 })
    }

    // Verify the daily reading exists
    const reading = db.prepare('SELECT id FROM daily_readings WHERE id = ?').get(dailyReadingId)
    if (!reading) {
      return NextResponse.json({ error: 'Leitura não encontrada' }, { status: 404 })
    }

    db.prepare(
      'INSERT INTO completions (user_id, daily_reading_id) VALUES (?, ?)'
    ).run(user.id, dailyReadingId)

    return NextResponse.json({ ok: true }, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 })
  }
}

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth()
    const db = await getDb()
    const month = req.nextUrl.searchParams.get('month')
    const year = req.nextUrl.searchParams.get('year')

    let query = `
      SELECT c.id, c.completed_at, dr.date, dr.chapters
      FROM completions c
      JOIN daily_readings dr ON c.daily_reading_id = dr.id
      JOIN reading_plans rp ON dr.plan_id = rp.id
      WHERE c.user_id = ?
    `
    const params: any[] = [user.id]

    if (month && year) {
      query += ' AND rp.month = ? AND rp.year = ?'
      params.push(month, year)
    }

    query += ' ORDER BY dr.date DESC'
    const completions = db.prepare(query).all(...params)

    return NextResponse.json({ completions })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 })
  }
}
