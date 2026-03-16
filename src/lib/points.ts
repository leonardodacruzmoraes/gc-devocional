import { getDb } from './db'

const POINTS_PER_DAY = 10
const STREAK_BONUS = 5
const MONTH_BONUS = 20

export interface MemberPoints {
  userId: number
  name: string
  totalPoints: number
  streak: number
}

export interface GcRanking {
  gcId: number
  gcName: string
  totalPoints: number
  memberCount: number
}

async function getStreak(userId: number, upToDate: string): Promise<number> {
  const db = await getDb()
  const completions = db.prepare(`
    SELECT DISTINCT dr.date
    FROM completions c
    JOIN daily_readings dr ON c.daily_reading_id = dr.id
    WHERE c.user_id = ?
    ORDER BY dr.date DESC
  `).all(userId) as { date: string }[]

  let streak = 0
  const dates = completions.map(c => c.date)

  let current = new Date(upToDate + 'T12:00:00')
  for (let i = 0; i < 365; i++) {
    const dateStr = current.toISOString().slice(0, 10)
    if (dates.includes(dateStr)) {
      streak++
      current.setDate(current.getDate() - 1)
    } else {
      break
    }
  }

  return streak
}

export async function getUserStreak(userId: number): Promise<number> {
  const today = new Date().toISOString().slice(0, 10)
  return getStreak(userId, today)
}

export async function getWeeklyGcRanking(): Promise<GcRanking[]> {
  const db = await getDb()
  const now = new Date()
  const dayOfWeek = now.getDay()
  const monday = new Date(now)
  monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1))
  const mondayStr = monday.toISOString().slice(0, 10)
  const sundayDate = new Date(monday)
  sundayDate.setDate(monday.getDate() + 6)
  const sundayStr = sundayDate.toISOString().slice(0, 10)

  const rankings = db.prepare(`
    SELECT g.id as gcId, g.name as gcName,
      COALESCE(SUM(
        CASE WHEN dr.date >= ? AND dr.date <= ? THEN ${POINTS_PER_DAY} ELSE 0 END
      ), 0) as totalPoints,
      (SELECT COUNT(*) FROM users WHERE gc_id = g.id) as memberCount
    FROM gcs g
    LEFT JOIN users u ON u.gc_id = g.id
    LEFT JOIN completions c ON c.user_id = u.id
    LEFT JOIN daily_readings dr ON c.daily_reading_id = dr.id
    GROUP BY g.id
    ORDER BY totalPoints DESC
  `).all(mondayStr, sundayStr) as GcRanking[]

  return rankings
}

export async function getAnnualGcRanking(): Promise<GcRanking[]> {
  const db = await getDb()
  const year = new Date().getFullYear()
  const startDate = `${year}-01-01`
  const endDate = `${year}-12-31`

  const rankings = db.prepare(`
    SELECT g.id as gcId, g.name as gcName,
      COALESCE(SUM(
        CASE WHEN dr.date >= ? AND dr.date <= ? THEN ${POINTS_PER_DAY} ELSE 0 END
      ), 0) as totalPoints,
      (SELECT COUNT(*) FROM users WHERE gc_id = g.id) as memberCount
    FROM gcs g
    LEFT JOIN users u ON u.gc_id = g.id
    LEFT JOIN completions c ON c.user_id = u.id
    LEFT JOIN daily_readings dr ON c.daily_reading_id = dr.id
    GROUP BY g.id
    ORDER BY totalPoints DESC
  `).all(startDate, endDate) as GcRanking[]

  return rankings
}

export async function getGcMemberRanking(gcId: number): Promise<MemberPoints[]> {
  const db = await getDb()
  const year = new Date().getFullYear()

  const members = db.prepare(`
    SELECT u.id as userId, u.name,
      COALESCE(COUNT(c.id), 0) * ${POINTS_PER_DAY} as totalPoints
    FROM users u
    LEFT JOIN completions c ON c.user_id = u.id
    LEFT JOIN daily_readings dr ON c.daily_reading_id = dr.id
      AND dr.date >= ? AND dr.date <= ?
    WHERE u.gc_id = ?
    GROUP BY u.id
    ORDER BY totalPoints DESC
  `).all(`${year}-01-01`, `${year}-12-31`, gcId) as MemberPoints[]

  const results: MemberPoints[] = []
  for (const m of members) {
    results.push({
      ...m,
      streak: await getUserStreak(m.userId),
    })
  }
  return results
}
