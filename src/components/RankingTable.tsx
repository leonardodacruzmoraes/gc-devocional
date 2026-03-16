'use client'

interface RankingItem {
  position: number
  name: string
  points: number
  extra?: string
}

export default function RankingTable({
  title,
  items,
  emptyMessage = 'Nenhum dado disponível',
}: {
  title: string
  items: RankingItem[]
  emptyMessage?: string
}) {
  return (
    <div className="card animate-in">
      <h3 className="font-bold text-stone-800 mb-4 text-lg">{title}</h3>
      {items.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-stone-100 flex items-center justify-center">
            <svg className="w-6 h-6 text-stone-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <p className="text-sm text-stone-400">{emptyMessage}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((item, i) => {
            const isTop3 = item.position <= 3
            const medals: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' }

            return (
              <div
                key={i}
                className={`flex items-center justify-between p-3.5 rounded-xl transition-all ${
                  item.position === 1
                    ? 'bg-gradient-to-r from-brand-50 to-amber-50/50 border-2 border-brand-200/60 shadow-sm'
                    : item.position === 2
                    ? 'bg-stone-50/80 border border-stone-200/60'
                    : item.position === 3
                    ? 'bg-stone-50/50 border border-stone-100'
                    : 'hover:bg-stone-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-black ${
                    item.position === 1 ? 'bg-brand-100 text-brand-700' :
                    item.position === 2 ? 'bg-stone-200 text-stone-600' :
                    item.position === 3 ? 'bg-orange-100 text-orange-600' :
                    'bg-stone-100 text-stone-400'
                  }`}>
                    {isTop3 ? medals[item.position] : item.position}
                  </div>
                  <div>
                    <p className="font-semibold text-stone-800 text-sm">{item.name}</p>
                    {item.extra && <p className="text-xs text-stone-400">{item.extra}</p>}
                  </div>
                </div>
                <div className="text-right">
                  <span className={`font-black text-sm ${
                    item.position === 1 ? 'text-brand-600' : 'text-stone-600'
                  }`}>
                    {item.points}
                  </span>
                  <span className="text-xs text-stone-400 ml-1">pts</span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
