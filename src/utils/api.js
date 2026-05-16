const BASE = 'https://payment-assignment.onrender.com'

export async function initiatePayment(payload, hash) {
  const res = await fetch(`${BASE}/initiate-payment`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Hash': hash,
    },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.message || `Server error ${res.status}`)
  }
  return res.json()
}

export async function fetchTransactions(page = 1, limit = 100) {
  const res = await fetch(`${BASE}/transactions?page=${page}&limit=${limit}`)
  if (!res.ok) throw new Error(`Failed to fetch transactions (${res.status})`)
  return res.json()
}
