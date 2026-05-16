import React from 'react'

export default function FormField({ label, error, hint, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-xs font-semibold text-white/50 uppercase tracking-wider">
          {label}
        </label>
      )}
      {children}
      {error && <p className="text-xs text-danger mt-0.5">{error}</p>}
      {hint && !error && <p className="text-xs text-white/25 mt-0.5">{hint}</p>}
    </div>
  )
}
