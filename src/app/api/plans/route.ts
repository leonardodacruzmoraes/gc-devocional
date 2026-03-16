import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { getDb } from '@/lib/db'
import { generateDailyReadings } from '@/lib/bible'

export async function GET() {
  try {
    await requireAuth()
    const db = await getDb()
    const plans = db.prepare('SELECT * FROM reading_plans ORDER BY year DESC, month DESC').all()
    return NextResponse.json({ plans })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(['supervisor'])
    const { month, year, books, chaptersPerDay, weekdays } = await req.json()

    if (!month || !year || !books || !chaptersPerDay) {
      return NextResponse.json({ error: 'Todos os campos são obrigatórios' }, { status: 400 })
    }

    const db = await getDb()

    // Remove existing plan for this month/year
    const existing = db.prepare('SELECT id FROM reading_plans WHERE month = ? AND year = ?').get(month, year) as any
    if (existing) {
      db.prepare('DELETE FROM daily_readings WHERE plan_id = ?').run(existing.id)
      db.prepare('DELETE FROM reading_plans WHERE id = ?').run(existing.id)
    }

    const booksArray = Array.isArray(books) ? books : books.split(',').map((b: string) => b.trim())
    const booksJson = JSON.stringify(booksArray)
    const selectedDays = weekdays && weekdays.length > 0 ? weekdays : [1, 2, 3, 4, 5]
    const weekdaysJson = JSON.stringify(selectedDays)

    const result = db.prepare(
      'INSERT INTO reading_plans (month, year, books, chapters_per_day, weekdays, created_by) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(month, year, booksJson, chaptersPerDay, weekdaysJson, user.id)

    const planId = result.lastInsertRowid

    // Generate daily readings based on selected weekdays
    const readings = generateDailyReadings(booksArray, chaptersPerDay, month, year, selectedDays)
    const insertReading = db.prepare(
      'INSERT INTO daily_readings (plan_id, date, chapters) VALUES (?, ?, ?)'
    )

    for (const reading of readings) {
      insertReading.run(planId, reading.date, JSON.stringify(reading.chapters))
    }

    return NextResponse.json({ id: planId, readingDays: readings.length }, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 403 })
  }
}
