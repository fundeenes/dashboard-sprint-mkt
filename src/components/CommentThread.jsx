import { initials, formatDate } from '../lib/state'

export default function CommentThread({ description, comments }) {
  const hasDescription = description && description.trim().length > 0
  const hasComments = comments && comments.length > 0

  if (!hasDescription && !hasComments) {
    return <p className="text-sm italic text-gray-400">Sin actividad</p>
  }

  return (
    <div className="space-y-4">
      {hasDescription && (
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-400">Descripción</p>
          <p className="whitespace-pre-wrap text-sm text-gray-700">{description}</p>
        </div>
      )}

      {hasComments && (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
            Comentarios ({comments.length})
          </p>
          <ul className="space-y-3">
            {comments.map((comment) => (
              <li key={comment.id} className="flex gap-3">
                <div className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-fundeen-purple text-xs font-semibold text-white">
                  {initials(comment.author)}
                </div>
                <div className="min-w-0 flex-1 rounded-md bg-gray-50 px-3 py-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                    <span className="text-sm font-medium text-gray-800">{comment.author}</span>
                    <span className="text-xs text-gray-400">{formatDate(comment.createdAt)}</span>
                  </div>
                  <p className="mt-0.5 whitespace-pre-wrap text-sm text-gray-600">{comment.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
