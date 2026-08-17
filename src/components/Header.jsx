export default function Header({ cycleName, updatedAt, onRefresh, refreshing }) {
  return (
    <header className="bg-fundeen-purple text-white">
      <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold sm:text-2xl">Sprint MKT · Fundeen</h1>
            <p className="mt-1 text-sm text-white/70">
              {cycleName ? `Ciclo: ${cycleName}` : 'Equipo FUN · Etiqueta MKT'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {updatedAt && (
              <span className="text-xs text-white/60">
                Última actualización: {new Date(updatedAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
            <a
              href="mailto:product@fundeen.com?subject=TICKET%20-%20"
              className="rounded-md bg-white/10 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-white/20"
            >
              Abrir ticket a Producto
            </a>
            <button
              onClick={onRefresh}
              disabled={refreshing}
              className="rounded-md bg-white/10 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-white/20 disabled:opacity-50"
            >
              {refreshing ? 'Actualizando…' : 'Refrescar'}
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
