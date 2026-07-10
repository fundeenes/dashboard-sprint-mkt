import { getSprintData } from '../../server/linear-client.js'

export async function handler(event) {
  try {
    const forceRefresh = event.queryStringParameters?.refresh === 'true'
    const data = await getSprintData({ apiKey: process.env.LINEAR_API_KEY, forceRefresh })

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(data),
    }
  } catch (err) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        configOk: true,
        error: 'server_error',
        message: 'Error inesperado en el servidor.',
      }),
    }
  }
}
