const TOKEN_URL = 'https://id.twitch.tv/oauth2/token'
const GAMES_URL = 'https://api.igdb.com/v4/games'
const MAX_QUERY_LENGTH = 4000
const MAX_BODY_BYTES = 16 * 1024

const publicError = (statusCode, message) => {
  const error = new Error(message)
  error.statusCode = statusCode
  error.publicMessage = message
  return error
}

const setCorsHeaders = (res) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
}

const sendJson = (res, statusCode, payload) => {
  res.statusCode = statusCode
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  setCorsHeaders(res)
  res.end(JSON.stringify(payload))
}

const readJsonBody = async (req) => {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') return JSON.parse(req.body || '{}')
    if (Buffer.isBuffer(req.body)) return JSON.parse(req.body.toString('utf8') || '{}')
    return req.body
  }

  const chunks = []
  let size = 0
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    size += buffer.length
    if (size > MAX_BODY_BYTES) throw publicError(413, 'Request body is too large.')
    chunks.push(buffer)
  }
  const raw = Buffer.concat(chunks).toString('utf8')
  return raw ? JSON.parse(raw) : {}
}

/**
 * Builds a Vercel-compatible IGDB proxy handler with an in-memory Twitch
 * client-credentials token cache. Credentials stay on the server.
 */
export const createIgdbHandler = ({ clientId, clientSecret } = {}) => {
  const id = String(clientId || '').trim()
  const secret = String(clientSecret || '').trim()
  let cachedToken = ''
  let tokenExpiresAt = 0
  let pendingToken = null

  const getAccessToken = async () => {
    if (cachedToken && Date.now() < tokenExpiresAt) return cachedToken
    if (!id || !secret) {
      throw publicError(503, 'IGDB credentials are not configured.')
    }

    if (!pendingToken) {
      pendingToken = (async () => {
        let response
        try {
          response = await fetch(TOKEN_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
              client_id: id,
              client_secret: secret,
              grant_type: 'client_credentials',
            }).toString(),
          })
        } catch {
          throw publicError(502, 'Could not reach Twitch OAuth.')
        }

        if (!response.ok) {
          throw publicError(
            502,
            `Twitch OAuth responded with ${response.status}.`
          )
        }

        let data
        try {
          data = await response.json()
        } catch {
          throw publicError(502, 'Twitch OAuth returned invalid JSON.')
        }

        const token = typeof data?.access_token === 'string' ? data.access_token : ''
        if (!token) {
          throw publicError(502, 'Twitch OAuth did not return an access token.')
        }

        const expiresIn = Number(data?.expires_in)
        const lifetimeSeconds =
          Number.isFinite(expiresIn) && expiresIn > 0 ? expiresIn : 3600
        cachedToken = token
        tokenExpiresAt = Date.now() + Math.max(30, lifetimeSeconds - 60) * 1000
        return token
      })().finally(() => {
        pendingToken = null
      })
    }

    return pendingToken
  }

  const callIgdb = async (query) => {
    const token = await getAccessToken()
    try {
      return await fetch(GAMES_URL, {
        method: 'POST',
        headers: {
          'Client-ID': id,
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
          'Content-Type': 'text/plain',
        },
        body: query,
      })
    } catch {
      throw publicError(502, 'Could not reach IGDB.')
    }
  }

  const runQuery = async (query) => {
    let response = await callIgdb(query)

    // A cached token can expire early (or be revoked); retry once with a fresh one.
    if (response.status === 401) {
      cachedToken = ''
      tokenExpiresAt = 0
      response = await callIgdb(query)
    }

    if (!response.ok) {
      const statusCode = response.status === 429 ? 429 : 502
      throw publicError(statusCode, `IGDB responded with ${response.status}.`)
    }

    let data
    try {
      data = await response.json()
    } catch {
      throw publicError(502, 'IGDB returned invalid JSON.')
    }
    if (!Array.isArray(data)) {
      throw publicError(502, 'IGDB returned an unexpected payload.')
    }
    return data
  }

  return async function igdbHandler(req, res) {
    setCorsHeaders(res)
    const method = String(req.method || 'GET').toUpperCase()

    if (method === 'OPTIONS') {
      res.statusCode = 204
      res.end()
      return
    }

    if (method !== 'POST') {
      res.setHeader('Allow', 'POST, OPTIONS')
      sendJson(res, 405, { error: 'Method not allowed. Use POST.' })
      return
    }

    if (!id || !secret) {
      sendJson(res, 503, { error: 'IGDB credentials are not configured.' })
      return
    }

    let body
    try {
      body = await readJsonBody(req)
    } catch (error) {
      const statusCode = error?.statusCode || 400
      sendJson(res, statusCode, {
        error: error?.publicMessage || 'Request body must be valid JSON.',
      })
      return
    }

    const query = typeof body?.query === 'string' ? body.query.trim() : ''
    if (!query) {
      sendJson(res, 400, { error: 'A non-empty IGDB query string is required.' })
      return
    }
    if (query.length > MAX_QUERY_LENGTH) {
      sendJson(res, 400, {
        error: `Query must be ${MAX_QUERY_LENGTH} characters or fewer.`,
      })
      return
    }

    try {
      const data = await runQuery(query)
      sendJson(res, 200, { data })
    } catch (error) {
      sendJson(res, error?.statusCode || 502, {
        error: error?.publicMessage || 'IGDB proxy request failed.',
      })
    }
  }
}

export default createIgdbHandler({
  clientId: process.env.IGDB_CLIENT_ID,
  clientSecret: process.env.IGDB_CLIENT_SECRET,
})
