import React from 'react'

const accent = {
  blue: 'before:bg-accent text-accent',
  green: 'before:bg-success text-success',
  purple: 'before:bg-accent-2 text-accent-2',
  red: 'before:bg-danger text-danger',
}

export default function StatCard({ label, value, note, color = 'blue' }) {
  return (
    <div className={`glass-card p-5 relative overflow-hidden
                     before:absolute before:top-0 before:left-0 before:right-0 before:h-[3px]
                     before:rounded-t-2xl ${accent[color]}`}>
      <p className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-2.5">
        {label}
      </p>
      <p className="font-display text-3xl font-extrabold mb-1">
        {value}
      </p>
      <p className="text-xs text-white/25">{note}</p>
    </div>
  )
}
