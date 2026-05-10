const API_BASE = "http://localhost:5000/api"

function getToken() {
  return localStorage.getItem("token")
}

function buildHeaders(withJson) {
  const headers = {}

  if (withJson) {
    headers["Content-Type"] = "application/json"
  }

  const token = getToken()
  if (token) {
    headers.Authorization = "Bearer " + token
  }

  return headers
}

async function parseResponse(res) {
  const data = await res.json()
  if (!res.ok) {
    const msg = data.message || "Request failed"
    throw new Error(msg)
  }
  return data
}

export async function apiGet(path) {
  const res = await fetch(API_BASE + path, { method: "GET", headers: buildHeaders(false) })
  return parseResponse(res)
}

export async function apiPost(path, body) {
  const res = await fetch(API_BASE + path, {
    method: "POST",
    headers: buildHeaders(true),
    body: JSON.stringify(body)
  })
  return parseResponse(res)
}

export async function apiPut(path, body) {
  const res = await fetch(API_BASE + path, {
    method: "PUT",
    headers: buildHeaders(true),
    body: JSON.stringify(body)
  })
  return parseResponse(res)
}

export async function apiDelete(path) {
  const res = await fetch(API_BASE + path, {
    method: "DELETE",
    headers: buildHeaders(false)
  })
  return parseResponse(res)
}
