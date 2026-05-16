import React, { useState } from 'react'
import { Lock, CreditCard, User, Mail, Shield, CheckCircle } from 'lucide-react'
import CardPreview from '../components/CardPreview'
import FormField from '../components/FormField'
import RedirectModal from '../components/RedirectModal'
import StatusModal from '../components/StatusModal'
import { formatCardInput, luhnCheck, computeHmacHash, validateCheckoutForm, formatAmount } from '../utils/helpers'
import { initiatePayment } from '../utils/api'

const COUNTRIES = [
  { value: '', label: 'Select Country' },
  { value: 'US', label: 'United States' },
  { value: 'GB', label: 'United Kingdom' },
  { value: 'IN', label: 'India' },
  { value: 'AE', label: 'United Arab Emirates' },
  { value: 'SG', label: 'Singapore' },
  { value: 'AU', label: 'Australia' },
  { value: 'CA', label: 'Canada' },
  { value: 'DE', label: 'Germany' },
  { value: 'FR', label: 'France' },
  { value: 'JP', label: 'Japan' },
]

const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'AED', 'SGD', 'AUD']

const currentYear = new Date().getFullYear()
const YEARS = Array.from({ length: 13 }, (_, i) => currentYear + i)
const MONTHS = [
  '01','02','03','04','05','06','07','08','09','10','11','12',
]

export default function CheckoutPage({ toast }) {
  const [form, setForm] = useState({
    holderName: '', email: '', cardNumber: '', expMonth: '', expYear: '',
    cvv: '', amount: '', currency: 'USD', country: '', phone: '', address: '',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [redirectUrl, setRedirectUrl] = useState(null)
  const [finalStatus, setFinalStatus] = useState(null)

  const set = (key, value) => {
    setForm(f => ({ ...f, [key]: value }))
    if (errors[key]) setErrors(e => ({ ...e, [key]: '' }))
  }

  const handleCardNumber = (e) => {
    set('cardNumber', formatCardInput(e.target.value))
  }

  const rawCard = form.cardNumber.replace(/\s/g, '')
  const luhnValid = rawCard.length === 16 && luhnCheck(rawCard)

  const handleSubmit = async () => {
    const errs = validateCheckoutForm(form)
    if (Object.keys(errs).length) {
      setErrors(errs)
      toast('Please fix the form errors', 'error')
      return
    }
    setLoading(true)
    try {
      const hash = await computeHmacHash(form.email, rawCard)
      const payload = {
        card_holder_name: form.holderName.trim(),
        email: form.email.trim(),
        card_number: rawCard,
        expiry_month: form.expMonth,
        expiry_year: String(form.expYear),
        cvv: form.cvv,
        amount: parseFloat(form.amount),
        currency: form.currency,
        country: form.country,
        address: form.address.trim(),
        phone: form.phone.trim(),
      }
      const data = await initiatePayment(payload, hash)
      if (data.redirection_url) {
        setRedirectUrl(data.redirection_url)
      } else if (data.status) {
        setFinalStatus(data.status)
      } else {
        toast('Unexpected server response', 'error')
      }
    } catch (err) {
      toast(err.message || 'Payment failed. Please try again.', 'error')
    } finally {
      setLoading(false)
    }
  }

  const amtVal = parseFloat(form.amount) || 0

  return (
    <div className="min-h-[calc(100vh-64px)] py-10 px-4">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 items-start">

        <div className="animate-fade-up">
          <h1 className="font-display text-3xl font-extrabold mb-1 tracking-tight">
            Secure Checkout
          </h1>
          <p className="text-white/40 text-sm mb-8">
            All data is encrypted and protected by AXIPAYS
          </p>

          <CardPreview
            holderName={form.holderName}
            cardNumber={form.cardNumber}
            expMonth={form.expMonth}
            expYear={form.expYear}
          />

          <Section label="Card Information" icon={<CreditCard size={14} />}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Cardholder Name" error={errors.holderName}>
                <input
                  className={`input-field ${errors.holderName ? 'error' : ''}`}
                  placeholder="John Doe"
                  value={form.holderName}
                  onChange={e => set('holderName', e.target.value)}
                />
              </FormField>
              <FormField label="Email Address" error={errors.email}>
                <input
                  className={`input-field ${errors.email ? 'error' : ''}`}
                  type="email"
                  placeholder="john@example.com"
                  value={form.email}
                  onChange={e => set('email', e.target.value)}
                />
              </FormField>
            </div>
            <FormField label="Card Number" error={errors.cardNumber}
              hint={luhnValid ? undefined : undefined}
            >
              <div className="relative">
                <input
                  className={`input-field font-mono tracking-widest ${errors.cardNumber ? 'error' : ''}`}
                  placeholder="•••• •••• •••• ••••"
                  value={form.cardNumber}
                  onChange={handleCardNumber}
                  maxLength={19}
                />
                {luhnValid && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1
                                   text-success text-xs font-semibold">
                    <CheckCircle size={13} /> Valid
                  </span>
                )}
              </div>
              {errors.cardNumber && (
                <p className="text-xs text-danger">{errors.cardNumber}</p>
              )}
            </FormField>
            <div className="grid grid-cols-3 gap-4">
              <FormField label="Month" error={errors.expMonth}>
                <select
                  className={`select-field ${errors.expMonth ? 'error' : ''}`}
                  value={form.expMonth}
                  onChange={e => set('expMonth', e.target.value)}
                >
                  <option value="">MM</option>
                  {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </FormField>
              <FormField label="Year" error={errors.expYear}>
                <select
                  className={`select-field ${errors.expYear ? 'error' : ''}`}
                  value={form.expYear}
                  onChange={e => set('expYear', e.target.value)}
                >
                  <option value="">YYYY</option>
                  {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </FormField>
              <FormField label="CVV / CVC" error={errors.cvv}>
                <input
                  className={`input-field font-mono ${errors.cvv ? 'error' : ''}`}
                  type="password"
                  placeholder="•••"
                  maxLength={4}
                  value={form.cvv}
                  onChange={e => set('cvv', e.target.value.replace(/\D/g, ''))}
                />
              </FormField>
            </div>
          </Section>

          <Section label="Payment Details" icon={<Lock size={14} />}>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Amount" error={errors.amount}>
                <input
                  className={`input-field ${errors.amount ? 'error' : ''}`}
                  type="number"
                  placeholder="0.00"
                  min="0.01"
                  step="0.01"
                  value={form.amount}
                  onChange={e => set('amount', e.target.value)}
                />
              </FormField>
              <FormField label="Currency">
                <select
                  className="select-field"
                  value={form.currency}
                  onChange={e => set('currency', e.target.value)}
                >
                  {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </FormField>
            </div>
          </Section>

          <Section label="Billing Details" icon={<User size={14} />}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Country" error={errors.country}>
                <select
                  className={`select-field ${errors.country ? 'error' : ''}`}
                  value={form.country}
                  onChange={e => set('country', e.target.value)}
                >
                  {COUNTRIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </FormField>
              <FormField label="Phone Number" error={errors.phone}>
                <input
                  className={`input-field ${errors.phone ? 'error' : ''}`}
                  type="tel"
                  placeholder="+1 234 567 8900"
                  value={form.phone}
                  onChange={e => set('phone', e.target.value)}
                />
              </FormField>
              <div className="sm:col-span-2">
                <FormField label="Billing Address" error={errors.address}>
                  <input
                    className={`input-field ${errors.address ? 'error' : ''}`}
                    placeholder="123 Main Street, City, State, ZIP"
                    value={form.address}
                    onChange={e => set('address', e.target.value)}
                  />
                </FormField>
              </div>
            </div>
          </Section>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full py-4 rounded-xl font-semibold text-base text-white
                       bg-gradient-to-r from-accent to-accent-2 transition-all duration-200
                       hover:shadow-lg hover:shadow-accent/25 hover:-translate-y-0.5
                       active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed
                       disabled:hover:translate-y-0 flex items-center justify-center gap-3"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-white/30
                                border-t-white animate-spin-slow" />
                Processing...
              </>
            ) : (
              <>
                <Lock size={16} />
                {amtVal > 0 ? `Pay ${formatAmount(amtVal, form.currency)}` : 'Pay Now'}
              </>
            )}
          </button>

          <p className="text-center text-xs text-white/20 mt-4">
            🔒 256-bit SSL · HMAC-SHA256 secured · PCI DSS compliant
          </p>
        </div>

        <div className="animate-fade-up space-y-4 lg:sticky lg:top-24">
          <div className="glass-card p-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-4
                          flex items-center gap-2">
              <Shield size={12} className="text-success" /> Security Features
            </p>
            {[
              'HMAC-SHA256 encrypted requests',
              'Luhn algorithm card validation',
              'Card data always masked',
              'Secure redirect & iframe support',
              'No raw sensitive data exposed',
            ].map(item => (
              <div key={item} className="flex items-center gap-3 py-2.5 border-b border-white/[0.05]
                                         last:border-0 last:pb-0 text-sm text-white/50">
                <CheckCircle size={13} className="text-accent shrink-0" />
                {item}
              </div>
            ))}
          </div>

          <div className="glass-card p-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-4">
              Order Summary
            </p>
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-white/50">
                <span>Subtotal</span>
                <span>{amtVal > 0 ? formatAmount(amtVal, form.currency) : '–'}</span>
              </div>
              <div className="flex justify-between text-sm text-white/50">
                <span>Processing fee</span>
                <span>$0.00</span>
              </div>
              <div className="h-px bg-white/[0.06] my-1" />
              <div className="flex justify-between font-semibold text-base text-white">
                <span>Total Due</span>
                <span>{amtVal > 0 ? formatAmount(amtVal, form.currency) : '–'}</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {redirectUrl && (
        <RedirectModal
          url={redirectUrl}
          onClose={() => setRedirectUrl(null)}
          onStatusReceived={(s) => { setRedirectUrl(null); setFinalStatus(s) }}
        />
      )}
      {finalStatus && (
        <StatusModal
          status={finalStatus}
          onClose={() => setFinalStatus(null)}
        />
      )}
    </div>
  )
}

function Section({ label, icon, children }) {
  return (
    <div className="mt-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-accent
                    flex items-center gap-2 mb-4">
        {icon} {label}
      </p>
      <div className="space-y-4">{children}</div>
    </div>
  )
}
