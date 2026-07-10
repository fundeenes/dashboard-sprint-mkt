export default function StatusMessage({ title, message, tone = 'info', onRetry }) {
  const toneClasses = {
    info: 'border-gray-200 bg-white text-gray-600',
    warning: 'border-amber-200 bg-amber-50 text-amber-800',
    error: 'border-red-200 bg-red-50 text-red-800',
  }[tone]

  return (
    <div className={`mx-auto max-w-xl rounded-lg border p-6 text-center shadow-sm ${toneClasses}`}>
      <p className="text-base font-semibold">{title}</p>
      <p className="mt-2 text-sm">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 rounded-md bg-fundeen-purple px-4 py-2 text-sm font-medium text-white transition hover:bg-fundeen-mauve"
        >
          Reintentar
        </button>
      )}
    </div>
  )
}
