import React from 'react'
import { detectNetwork } from '../utils/helpers'

export default function CardPreview({ holderName, cardNumber, expMonth, expYear }) {
  const raw = cardNumber.replace(/\s/g, '')
  const masked = raw
    ? raw.replace(/\d(?=\d{4})/g, '•').replace(/(.{4})/g, '$1 ').trim()
    : '•••• •••• •••• ••••'
  const expiry = expMonth && expYear
    ? `${expMonth} / ${String(expYear).slice(-2)}`
    : 'MM / YY'
  const network = detectNetwork(raw)

  return (
    <div className="relative rounded-2xl p-7 overflow-hidden min-h-[196px]
                    border border-white/10 shadow-2xl"
      style={{
        background: 'linear-gradient(135deg, #1a2540 0%, #0d1424 50%, #1a2540 100%)',
      }}
    >
      <div className="absolute -top-14 -right-14 w-52 h-52 rounded-full
                      bg-accent/10 blur-2xl pointer-events-none" />
      <div className="absolute -bottom-10 left-10 w-44 h-44 rounded-full
                      bg-accent-2/10 blur-2xl pointer-events-none" />

      <div className="relative z-10 w-11 h-8 rounded-md mb-7"
        style={{
          background: 'linear-gradient(135deg, #d4a843, #f0c96a, #b8902e)',
        }}
      />

      <div className="relative z-10 font-mono text-lg tracking-[0.25em] text-white/90 mb-6">
        {masked}
      </div>

      <div className="relative z-10 flex justify-between items-end">
        <div>
          <p className="text-[10px] uppercase tracking-widest text-white/35 mb-1">Card Holder</p>
          <p className="text-sm font-medium text-white/85 tracking-wide uppercase truncate max-w-[140px]">
            {holderName || 'YOUR NAME'}
          </p>
        </div>
        <div className="text-center">
          <p className="text-[10px] uppercase tracking-widest text-white/35 mb-1">Expires</p>
          <p className="text-sm font-medium text-white/85">{expiry}</p>
        </div>
        <div className="font-display text-xl font-extrabold text-white/75">
          {network}
        </div>
      </div>
    </div>
  )
}
