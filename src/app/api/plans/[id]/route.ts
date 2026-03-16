import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { getDb } from '@/lib/db'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAuth()
    const db = await getDb()
    const { id } = await params
    const plan = db.prepare('SELECT * FROM reading_plans WHERE id = ?').get(id)
    if (!plan) return NextResponse.json({ error: 'Plano não encontrado' }, { status: 404 })

    const readings = db.prepare(
      'SELECT * FROM daily_readings WHERE plan_id = ? ORDER BY date'
    ).all(id)

    return NextResponse.json({ plan, readings })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 })
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAuth(['supervisor'])
    const db = await getDb()
    const { id } = await params
    const { readings } = await req.json()

    const plan = db.prepare('SELECT * FROM reading_plans WHERE id = ?').get(id)
    if (!plan) return NextResponse.json({ error: 'Plano não encontrado' }, { status: 404 })

    if (readings && Array.isArray(readings)) {
      // Delete existing readings and completions for this plan
      const existingReadings = db.prepare('SELECT id FROM daily_readings WHERE plan_id = ?').all(id)
      for (const r of existingReadings) {
        db.prepare('DELETE FROM completions WHERE daily_reading_id = ?').run((r as any).id)
      }
      db.prepare('DELETE FROM daily_readings WHERE plan_id = ?').run(id)

      // Insert updated readings
      for (const reading of readings) {
        if (reading.chapters && reading.chapters.length > 0) {
          db.prepare(
            'INSERT INTO daily_readings (plan_id, date, chapters) VALUES (?, ?, ?)'
          ).run(id, reading.date, JSON.stringify(reading.chapters))
        }
      }
    }

    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 403 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAuth(['supervisor'])
    const db = await getDb()
    const { id } = await params
    db.prepare('DELETE FROM daily_readings WHERE plan_id = ?').run(id)
    db.prepare('DELETE FROM reading_plans WHERE id = ?').run(id)
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 403 })
  }
}
