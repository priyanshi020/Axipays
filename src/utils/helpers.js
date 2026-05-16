export function luhnCheck(num) {
  const digits = String(num).replace(/\D/g, '')
  let sum = 0
  let alt = false
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = parseInt(digits[i])
    if (alt) { d *= 2; if (d > 9) d -= 9 }
    sum += d
    alt = !alt
  }
  return sum % 10 === 0
}

export async function computeHmacHash(email, cardNumber) {
  const raw = cardNumber.replace(/\s/g, '')
  const first6 = raw.slice(0, 6)
  const last4 = raw.slice(-4)
  const combined = first6 + last4
  const revCombined = combined.split('').reverse().join('')
  const revEmail = email.split('').reverse().join('')
  const message = (revEmail + 'AXIPAYS' + revCombined).toUpperCase()
  const key = 'AXI2026'

  const enc = new TextEncoder()
  const cryptoKey = await crypto.subtle.importKey(
    'raw', enc.encode(key),
    { name: 'HMAC', hash: 'SHA-256' },
    false, ['sign']
  )
  const sig = await crypto.subtle.sign('HMAC', cryptoKey, enc.encode(message))
  return Array.from(new Uint8Array(sig))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()
}

export function maskCardNumber(num) {
  const s = String(num).replace(/\D/g, '')
  if (s.length < 10) return s
  return s.slice(0, 6) + '•'.repeat(Math.max(0, s.length - 10)) + s.slice(-4)
}

export function formatCardDisplay(raw) {
  return raw.replace(/\s/g, '')
    .replace(/\d(?=\d{4})/g, '•')
    .replace(/(.{4})/g, '$1 ')
    .trim() || '•••• •••• •••• ••••'
}

export function formatCardInput(value) {
  return value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()
}

export function detectNetwork(num) {
  const n = String(num).replace(/\s/g, '')
  if (n.startsWith('4')) return 'VISA'
  if (/^5[1-5]/.test(n) || /^2[2-7]/.test(n)) return 'MASTERCARD'
  if (/^3[47]/.test(n)) return 'AMEX'
  if (/^6(?:011|5)/.test(n)) return 'DISCOVER'
  return 'CARD'
}

export const CURRENCY_SYMBOLS = {
  USD: '$', EUR: '€', GBP: '£', INR: '₹', AED: 'د.إ', SGD: 'S$', AUD: 'A$',
}

export function formatAmount(amount, currency = 'USD') {
  const sym = CURRENCY_SYMBOLS[currency] || currency + ' '
  return `${sym}${parseFloat(amount || 0).toFixed(2)}`
}

export function validateCheckoutForm(fields) {
  const errors = {}
  if (!fields.holderName?.trim()) errors.holderName = 'Cardholder name is required'
  if (!fields.email?.trim() || !/^[^@]+@[^@]+\.[^@]+$/.test(fields.email))
    errors.email = 'Valid email address required'
  const rawCard = fields.cardNumber?.replace(/\s/g, '') || ''
  if (rawCard.length !== 16) errors.cardNumber = 'Enter a 16-digit card number'
  else if (!luhnCheck(rawCard)) errors.cardNumber = 'Invalid card number (Luhn check failed)'
  if (!fields.expMonth) errors.expMonth = 'Required'
  if (!fields.expYear) errors.expYear = 'Required'
  if (!fields.cvv || fields.cvv.length < 3) errors.cvv = 'CVV must be 3–4 digits'
  if (!fields.amount || parseFloat(fields.amount) <= 0) errors.amount = 'Enter a valid amount'
  if (!fields.currency) errors.currency = 'Select currency'
  if (!fields.country) errors.country = 'Select a country'
  if (!fields.phone?.trim()) errors.phone = 'Phone number is required'
  if (!fields.address?.trim()) errors.address = 'Billing address is required'
  return errors
}
