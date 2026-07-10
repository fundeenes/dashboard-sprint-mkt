import { STATE_META } from '../lib/state'

export default function Filters({
  stateFilter,
  onStateChange,
  assigneeFilter,
  onAssigneeChange,
  assignees,
  visibleCount,
  totalCount,
}) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="flex items-center gap-2 text-sm">
          <span className="text-gray-500">Estado</span>
          <select
            value={stateFilter}
            onChange={(e) => onStateChange(e.target.value)}
            className="rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:border-fundeen-purple focus:outline-none"
          >
            <option value="all">Todos</option>
            {Object.entries(STATE_META).map(([key, meta]) => (
              <option key={key} value={key}>
                {meta.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2 text-sm">
          <span className="text-gray-500">Asignado a</span>
          <select
            value={assigneeFilter}
            onChange={(e) => onAssigneeChange(e.target.value)}
            className="rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:border-fundeen-purple focus:outline-none"
          >
            <option value="all">Todos</option>
            {assignees.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="text-sm text-gray-500">
        Mostrando {visibleCount} de {totalCount} issues
      </p>
    </div>
  )
}
