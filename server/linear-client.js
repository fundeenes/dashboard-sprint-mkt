const LINEAR_API_URL = 'https://api.linear.app/graphql'
const TEAM_KEY = 'FUN'
const LABEL_NAME = 'MKT'
const CACHE_TTL_MS = 60_000

let cache = { data: null, timestamp: 0 }

function buildAuthHeader(apiKey) {
  // Las Personal API Keys de Linear (prefijo "lin_api_") van SIN "Bearer".
  // Si en el futuro se usa un token OAuth, ese sí requiere el prefijo "Bearer ".
  return apiKey.startsWith('lin_api_') ? apiKey : `Bearer ${apiKey}`
}

async function linearRequest(apiKey, query, variables) {
  const res = await fetch(LINEAR_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      Authorization: buildAuthHeader(apiKey),
    },
    body: JSON.stringify({ query, variables }),
  })

  const json = await res.json()

  if (!res.ok || json.errors) {
    const message = json.errors?.map((e) => e.message).join('; ') || `Linear API respondió con estado ${res.status}`
    const error = new Error(message)
    error.status = res.status
    throw error
  }

  return json.data
}

async function findActiveCycle(apiKey) {
  const query = `
    query ActiveCycle($teamKey: String!) {
      teams(filter: { key: { eq: $teamKey } }) {
        nodes {
          id
          name
          cycles {
            nodes {
              id
              name
              isActive
              startsAt
              endsAt
            }
          }
        }
      }
    }
  `
  const data = await linearRequest(apiKey, query, { teamKey: TEAM_KEY })
  const team = data.teams.nodes[0]
  if (!team) return { team: null, cycle: null }

  const now = Date.now()
  const cycles = team.cycles.nodes
  const active =
    cycles.find((c) => c.isActive) ||
    cycles.find((c) => new Date(c.startsAt).getTime() <= now && now <= new Date(c.endsAt).getTime())

  return { team, cycle: active || null }
}

async function fetchIssues(apiKey, cycleId) {
  const query = `
    query SprintIssues($cycleId: ID!, $teamKey: String!, $label: String!) {
      issues(
        filter: {
          team: { key: { eq: $teamKey } }
          cycle: { id: { eq: $cycleId } }
          labels: { name: { eq: $label } }
        }
        first: 250
      ) {
        nodes {
          id
          identifier
          title
          description
          estimate
          updatedAt
          state { name type }
          assignee { name }
          labels { nodes { name } }
          comments {
            nodes {
              id
              body
              createdAt
              user { name }
            }
          }
        }
      }
    }
  `
  const data = await linearRequest(apiKey, query, { cycleId, teamKey: TEAM_KEY, label: LABEL_NAME })
  return data.issues.nodes
}

function bucketize(stateName, stateType) {
  const name = (stateName || '').toLowerCase()
  if (name.includes('bloque') || name.includes('block')) return 'blocked'
  if (name.includes('revis') || name.includes('review')) return 'in_review'
  switch (stateType) {
    case 'completed':
      return 'completed'
    case 'started':
      return 'in_progress'
    case 'cancelled':
      return 'cancelled'
    default:
      return 'pending'
  }
}

export async function getSprintData({ apiKey, forceRefresh = false } = {}) {
  if (!apiKey) {
    return {
      configOk: false,
      error: 'missing_api_key',
      message: 'Configuración pendiente: falta la API Key de Linear.',
    }
  }

  if (!forceRefresh && cache.data && Date.now() - cache.timestamp < CACHE_TTL_MS) {
    return cache.data
  }

  try {
    const { team, cycle } = await findActiveCycle(apiKey)

    if (!team) {
      const result = {
        configOk: true,
        error: 'team_not_found',
        message: `No se encontró el equipo "${TEAM_KEY}" en Linear.`,
      }
      cache = { data: result, timestamp: Date.now() }
      return result
    }

    if (!cycle) {
      const result = {
        configOk: true,
        error: 'no_active_cycle',
        message: `No hay un ciclo activo en este momento para el equipo ${TEAM_KEY}.`,
        team: { id: team.id, name: team.name },
      }
      cache = { data: result, timestamp: Date.now() }
      return result
    }

    const issues = await fetchIssues(apiKey, cycle.id)

    const result = {
      configOk: true,
      error: issues.length === 0 ? 'no_issues' : null,
      message: issues.length === 0 ? `No hay issues con la etiqueta "${LABEL_NAME}" en el ciclo activo.` : null,
      team: { id: team.id, name: team.name },
      cycle: { id: cycle.id, name: cycle.name, startsAt: cycle.startsAt, endsAt: cycle.endsAt },
      issues: issues.map((issue) => ({
        id: issue.id,
        identifier: issue.identifier,
        title: issue.title,
        description: issue.description || '',
        estimate: issue.estimate ?? 0,
        updatedAt: issue.updatedAt,
        state: issue.state?.name || 'Desconocido',
        bucket: bucketize(issue.state?.name, issue.state?.type),
        assignee: issue.assignee?.name || 'Sin asignar',
        labels: issue.labels?.nodes?.map((l) => l.name) || [],
        comments: (issue.comments?.nodes || [])
          .slice()
          .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
          .map((c) => ({
            id: c.id,
            body: c.body,
            createdAt: c.createdAt,
            author: c.user?.name || 'Desconocido',
          })),
      })),
      updatedAt: new Date().toISOString(),
    }

    cache = { data: result, timestamp: Date.now() }
    return result
  } catch (err) {
    return {
      configOk: true,
      error: 'linear_api_error',
      message: err.message || 'Error al conectar con la API de Linear.',
    }
  }
}

export function clearCache() {
  cache = { data: null, timestamp: 0 }
}
