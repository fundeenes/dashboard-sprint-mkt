import { Fragment } from 'react'
import { stateMeta, daysSince } from '../lib/state'
import CommentThread from './CommentThread'

const STALE_BLOCKED_DAYS = 3

export default function IssueTable({ issues, expandedId, onToggle }) {
  if (issues.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-8 text-center text-sm text-gray-500 shadow-sm">
        Ninguna issue coincide con los filtros seleccionados.
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
      <table className="w-full table-fixed text-left text-sm">
        <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
          <tr>
            <th className="w-20 px-4 py-3">ID</th>
            <th className="px-4 py-3">Título</th>
            <th className="w-32 px-4 py-3">Asignee</th>
            <th className="w-14 px-4 py-3 text-center">Pts</th>
            <th className="w-32 px-4 py-3">Estado</th>
          </tr>
        </thead>
        <tbody>
          {issues.map((issue) => {
            const meta = stateMeta(issue.bucket)
            const isExpanded = expandedId === issue.id
            const blockedDays = issue.bucket === 'blocked' ? daysSince(issue.updatedAt) : null
            const isStaleBlocked = blockedDays !== null && blockedDays >= STALE_BLOCKED_DAYS
            return (
              <Fragment key={issue.id}>
                <tr
                  onClick={() => onToggle(issue.id)}
                  className={`cursor-pointer border-t border-gray-100 transition hover:bg-gray-50 ${
                    isStaleBlocked ? 'bg-red-50' : isExpanded ? 'bg-gray-50' : ''
                  }`}
                >
                  <td className="truncate px-4 py-3 font-mono text-xs text-gray-500">{issue.identifier}</td>
                  <td className="truncate px-4 py-3 font-medium text-gray-800">{issue.title}</td>
                  <td className="truncate px-4 py-3 text-gray-600">{issue.assignee}</td>
                  <td className="px-4 py-3 text-center text-gray-600">{issue.estimate || '–'}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${meta.badge}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                      {meta.label}
                    </span>
                    {isStaleBlocked && (
                      <span className="ml-1.5 text-[11px] font-medium text-red-500">
                        hace {blockedDays}d
                      </span>
                    )}
                  </td>
                </tr>
                {isExpanded && (
                  <tr className="border-t border-gray-100 bg-gray-50/60">
                    <td colSpan={5} className="px-6 py-4">
                      <CommentThread description={issue.description} comments={issue.comments} />
                    </td>
                  </tr>
                )}
              </Fragment>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
