import { useCallback, useEffect, useMemo, useState } from 'react'
import Header from './components/Header'
import MetricsRow from './components/MetricsRow'
import ProgressBar from './components/ProgressBar'
import Filters from './components/Filters'
import IssueTable from './components/IssueTable'
import StatusMessage from './components/StatusMessage'

const AUTO_REFRESH_MS = 5 * 60 * 1000

const ERROR_COPY = {
  missing_api_key: {
    title: 'Configuración pendiente',
    message: 'Falta la API Key de Linear en el servidor. Contacta con quien gestione el despliegue para configurarla.',
    tone: 'warning',
  },
  team_not_found: {
    title: 'Equipo no encontrado',
    message: 'No se encontró el equipo FUN en Linear. Revisa que la API Key tenga acceso a este equipo.',
    tone: 'warning',
  },
  no_active_cycle: {
    title: 'Sin ciclo activo',
    message: 'No hay un ciclo activo en este momento para el equipo FUN.',
    tone: 'info',
  },
  no_issues: {
    title: 'Sin issues de MKT',
    message: 'No hay issues con la etiqueta MKT en el ciclo activo.',
    tone: 'info',
  },
  linear_api_error: {
    title: 'Error al conectar con Linear',
    message: null,
    tone: 'error',
  },
  server_error: {
    title: 'Error del servidor',
    message: 'Ha ocurrido un error inesperado. Inténtalo de nuevo en unos segundos.',
    tone: 'error',
  },
  network_error: {
    title: 'No se pudo contactar con el servidor',
    message: 'Comprueba tu conexión a internet e inténtalo de nuevo.',
    tone: 'error',
  },
}

export default function App() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [stateFilter, setStateFilter] = useState('all')
  const [assigneeFilter, setAssigneeFilter] = useState('all')
  const [expandedId, setExpandedId] = useState(null)

  const fetchData = useCallback(async ({ forceRefresh = false, silent = false } = {}) => {
    if (!silent) setRefreshing(true)
    try {
      const res = await fetch(`/api/sprint-data${forceRefresh ? '?refresh=true' : ''}`)
      const json = await res.json()
      setData(json)
    } catch (err) {
      setData({ configOk: true, error: 'network_error', message: null })
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
    const interval = setInterval(() => fetchData({ silent: true }), AUTO_REFRESH_MS)
    return () => clearInterval(interval)
  }, [fetchData])

  const issues = data?.issues || []

  const assignees = useMemo(() => {
    const set = new Set(issues.map((i) => i.assignee).filter(Boolean))
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'))
  }, [issues])

  const filteredIssues = useMemo(() => {
    return issues.filter((issue) => {
      if (stateFilter !== 'all' && issue.bucket !== stateFilter) return false
      if (assigneeFilter !== 'all' && issue.assignee !== assigneeFilter) return false
      return true
    })
  }, [issues, stateFilter, assigneeFilter])

  const metrics = useMemo(() => {
    const inProgress = issues.filter((i) => i.bucket === 'in_progress').length
    const inReview = issues.filter((i) => i.bucket === 'in_review').length
    const blocked = issues.filter((i) => i.bucket === 'blocked').length
    const completed = issues.filter((i) => i.bucket === 'completed').length
    const totalPoints = issues.reduce((sum, i) => sum + (i.estimate || 0), 0)
    const completedPoints = issues
      .filter((i) => i.bucket === 'completed')
      .reduce((sum, i) => sum + (i.estimate || 0), 0)
    return { total: issues.length, inProgress, inReview, blocked, completed, totalPoints, completedPoints }
  }, [issues])

  const handleToggle = (id) => setExpandedId((current) => (current === id ? null : id))

  let body
  if (loading) {
    body = <p className="text-center text-sm text-gray-500">Cargando datos del sprint…</p>
  } else if (!data?.configOk) {
    const copy = ERROR_COPY.missing_api_key
    body = <StatusMessage title={copy.title} message={copy.message} tone={copy.tone} />
  } else if (data.error) {
    const copy = ERROR_COPY[data.error] || ERROR_COPY.server_error
    body = (
      <StatusMessage
        title={copy.title}
        message={copy.message || data.message}
        tone={copy.tone}
        onRetry={() => fetchData({ forceRefresh: true })}
      />
    )
  } else {
    body = (
      <div className="space-y-4">
        <MetricsRow
          total={metrics.total}
          inProgress={metrics.inProgress}
          inReview={metrics.inReview}
          blocked={metrics.blocked}
          completed={metrics.completed}
        />
        <ProgressBar
          completedPoints={metrics.completedPoints}
          totalPoints={metrics.totalPoints}
          cycleEndsAt={data?.cycle?.endsAt}
        />
        <Filters
          stateFilter={stateFilter}
          onStateChange={setStateFilter}
          assigneeFilter={assigneeFilter}
          onAssigneeChange={setAssigneeFilter}
          assignees={assignees}
          visibleCount={filteredIssues.length}
          totalCount={issues.length}
        />
        <IssueTable issues={filteredIssues} expandedId={expandedId} onToggle={handleToggle} />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        cycleName={data?.cycle?.name}
        updatedAt={data?.updatedAt}
        onRefresh={() => fetchData({ forceRefresh: true })}
        refreshing={refreshing}
      />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">{body}</main>
    </div>
  )
}
