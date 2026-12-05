export class ApiError extends Error {
  constructor(code, userMessage, alternatives = []) {
    super(userMessage)
    this.code = code
    this.userMessage = userMessage
    this.alternatives = alternatives
  }
}

async function parse(res) {
  const body = await res.json().catch(() => null)
  if (!res.ok) {
    throw new ApiError(
      body?.error?.code || `HTTP_${res.status}`,
      body?.error?.userMessage || 'Something went wrong. Please try again.',
      body?.alternatives || [],
    )
  }
  return body
}

export const api = {
  stations: () => fetch('/api/stations').then(parse),
  route: ({ from, to, stepFree }) =>
    fetch('/api/route', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to, stepFree }),
    }).then(parse),
  ai: ({ text, language, stepFree, fromId }) =>
    fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, language, stepFree, fromId }),
    }).then(parse),
  lost: ({ imageBase64, mimeType, language }) =>
    fetch('/api/lost', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageBase64, mimeType, language }),
    }).then(parse),
}
