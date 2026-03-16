import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { getDb } from '@/lib/db'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await requireAuth()
    const db = await getDb()
    const { id } = await params
    const date = req.nextUrl.searchParams.get('date')

    let query = 'SELECT * FROM daily_readings WHERE plan_id = ?'
    const queryParams: any[] = [id]

    if (date) {
      query += ' AND date = ?'
      queryParams.push(date)
    }

    query += ' ORDER BY date'
    const readings = db.prepare(query).all(...queryParams)

    // Add completion status for current user
    const readingsWithStatus = readings.map((r: any) => {
      const completion = db.prepare(
        'SELECT id, completed_at FROM completions WHERE user_id = ? AND daily_reading_id = ?'
      ).get(user.id, r.id)
      return { ...r, completed: !!completion, completedAt: (completion as any)?.completed_at }
    })

    return NextResponse.json({ readings: readingsWithStatus })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 })
  }
}
