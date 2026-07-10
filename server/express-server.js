import 'dotenv/config'
import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getSprintData } from './linear-client.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distDir = path.join(__dirname, '..', 'dist')

const app = express()
const PORT = process.env.PORT || 3000

app.get('/api/sprint-data', async (req, res) => {
  try {
    const forceRefresh = req.query.refresh === 'true'
    const data = await getSprintData({ apiKey: process.env.LINEAR_API_KEY, forceRefresh })
    res.set('Content-Type', 'application/json; charset=utf-8')
    res.status(200).json(data)
  } catch (err) {
    res.status(500).json({
      configOk: true,
      error: 'server_error',
      message: 'Error inesperado en el servidor.',
    })
  }
})

app.use(express.static(distDir))

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next()
  res.sendFile(path.join(distDir, 'index.html'))
})

app.listen(PORT, () => {
  console.log(`Servidor Express escuchando en el puerto ${PORT}`)
})
