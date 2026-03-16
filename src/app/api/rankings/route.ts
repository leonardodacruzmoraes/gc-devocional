import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { getWeeklyGcRanking, getAnnualGcRanking, getGcMemberRanking } from '@/lib/points'

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth()
    const type = req.nextUrl.searchParams.get('type') || 'weekly'
    const gcId = req.nextUrl.searchParams.get('gc_id')

    if (type === 'weekly') {
      return NextResponse.json({ rankings: await getWeeklyGcRanking() })
    }

    if (type === 'annual') {
      return NextResponse.json({ rankings: await getAnnualGcRanking() })
    }

    if (type === 'members' && gcId) {
      // Members and leaders can only see their own GC
      if (user.role !== 'supervisor' && user.gc_id !== Number(gcId)) {
        return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
      }
      return NextResponse.json({ rankings: await getGcMemberRanking(Number(gcId)) })
    }

    return NextResponse.json({ error: 'Tipo inválido' }, { status: 400 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 })
  }
}
