function MetricCard({ label, value, accent }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <p className="text-sm text-gray-500">{label}</p>
      <p className={`mt-1 text-2xl font-semibold ${accent || 'text-gray-900'}`}>{value}</p>
    </div>
  )
}

export default function MetricsRow({ total, inProgress, inReview, blocked, completed }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 sm:gap-4">
      <MetricCard label="Total de issues" value={total} />
      <MetricCard label="En progreso" value={inProgress} accent="text-blue-600" />
      <MetricCard label="En revisión" value={inReview} accent="text-purple-600" />
      <MetricCard label="Bloqueadas" value={blocked} accent="text-red-600" />
      <MetricCard label="Completadas" value={completed} accent="text-green-600" />
    </div>
  )
}
