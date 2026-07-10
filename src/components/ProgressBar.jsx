export default function ProgressBar({ completedPoints, totalPoints }) {
  const pct = totalPoints > 0 ? Math.round((completedPoints / totalPoints) * 100) : 0

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between text-sm">
        <p className="font-medium text-gray-700">Progreso del sprint (story points)</p>
        <p className="text-gray-500">
          {completedPoints} / {totalPoints} pts · {pct}%
        </p>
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
