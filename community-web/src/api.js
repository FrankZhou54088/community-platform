const TOKEN_KEY = 'community_share_token'

export const session = {
  get token() { return localStorage.getItem(TOKEN_KEY) || '' },
  set token(value) { value ? localStorage.setItem(TOKEN_KEY, value) : localStorage.removeItem(TOKEN_KEY) },
  get loggedIn() { return Boolean(this.token) }
}

async function request(path, options = {}, base = '/api') {
  const headers = new Headers(options.headers || {})
  if (!(options.body instanceof FormData)) headers.set('Content-Type', 'application/json')
  if (session.token) headers.set('Authorization', `Bearer ${session.token}`)

  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), 6000)
  try {
    const response = await fetch(`${base}${path}`, { ...options, headers, signal: controller.signal })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok || payload.success === false) {
      const error = new Error(payload.message || `请求失败（${response.status}）`)
      error.code = payload.errorCode || response.status
      throw error
    }
    return payload
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('网关连接超时，请确认 8000 端口已启动')
    throw error
  } finally {
    window.clearTimeout(timeout)
  }
}

const post = (path, body, base) => request(path, { method: 'POST', body: JSON.stringify(body) }, base)

export const api = {
  login: body => post('/auth/login', body),
  logout: () => post('/auth/logout', {}),
  sendCode: phone => post('/auth/verification/code/send', { phone }),
  noteDetail: id => post('/note/note/detail', { id }),
  searchNotes: body => post('/search/search/note', body),
  publishedNotes: (userId, cursor) => post('/note/note/published/list', { userId, cursor }),
  likeNote: id => post('/note/note/like', { id }),
  unlikeNote: id => post('/note/note/unlike', { id }),
  collectNote: id => post('/note/note/collect', { id }),
  uncollectNote: id => post('/note/note/uncollect', { id }),
  publishNote: body => post('/note/note/publish', body),
  comments: (noteId, pageNo = 1) => post('/comment/comment/list', { noteId, pageNo }),
  publishComment: body => post('/comment/comment/publish', body),
  follow: followUserId => post('/relation/relation/follow', { followUserId }),
  unfollow: followUserId => post('/relation/relation/unfollow', { followUserId }),
  upload: file => {
    const body = new FormData()
    body.append('file', file)
    return request('/oss/file/upload', { method: 'POST', body })
  }
}
