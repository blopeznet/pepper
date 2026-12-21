// fetch -> JSON helper. Non-2xx responses throw an Error with `.status` so callers can map them to friendly messages.
export async function getJson(url, { signal } = {}) {
  const res = await fetch(url, { signal })
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status}`)
    err.status = res.status
    throw err
  }
  return res.json()
}
