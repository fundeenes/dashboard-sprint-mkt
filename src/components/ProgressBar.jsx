import { daysUntil } from '../lib/state'

function cycleCountdown(endsAt) {
  const days = daysUntil(endsAt)
  if (days === null) return null
  if (days > 1) return { text: `Quedan ${days} días`, tone: 'text-gray-500' }
  if (days === 1) return { text: 'Queda 1 día', tone: 'text-orange-600' }
  if (days === 0) return { text: 'Termina hoy', tone: 'text-orange-600' }
  return { text: `Ciclo finalizado hace ${Math.abs(days)} días`, tone: 'text-red-600' }
}

export default function ProgressBar({ completedPoints, totalPoints, cycleEndsAt }) {
  const pct = totalPoints > 0 ? Math.round((completedPoints / totalPoints) * 100) : 0
  const countdown = cycleCountdown(cycleEndsAt)

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
        <p className="font-medium text-gray-700">Progreso del sprint (story points)</p>
        <div className="flex items-center gap-3">
          {countdown && <span className={`text-xs font-medium ${countdown.tone}`}>{countdown.text}</span>}
          <p className="text-gray-500">
            {completedPoints} / {totalPoints} pts · {pct}%
          </p>
        </div>
      </div>
      <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-fundeen-orange transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
