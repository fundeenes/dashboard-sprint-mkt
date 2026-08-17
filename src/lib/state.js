export const STATE_META = {
  pending: { label: 'Pendiente', dot: 'bg-gray-400', badge: 'bg-gray-100 text-gray-700' },
  in_progress: { label: 'En progreso', dot: 'bg-blue-500', badge: 'bg-blue-100 text-blue-700' },
  in_review: { label: 'En revisión', dot: 'bg-purple-500', badge: 'bg-purple-100 text-purple-700' },
  blocked: { label: 'Bloqueada', dot: 'bg-red-500', badge: 'bg-red-100 text-red-700' },
  completed: { label: 'Completada', dot: 'bg-green-500', badge: 'bg-green-100 text-green-700' },
  cancelled: { label: 'Cancelada', dot: 'bg-slate-400', badge: 'bg-slate-100 text-slate-600' },
}

export function stateMeta(bucket) {
  return STATE_META[bucket] || STATE_META.pending
}

export function initials(name) {
  if (!name) return '?'
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

export function formatDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleString('es-ES', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function daysUntil(iso) {
  if (!iso) return null
  const diffMs = new Date(iso).getTime() - Date.now()
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24))
}

export function daysSince(iso) {
  if (!iso) return null
  const diffMs = Date.now() - new Date(iso).getTime()
  return Math.floor(diffMs / (1000 * 60 * 60 * 24))
}
