import React from 'react'
import { Shield } from 'lucide-react'

export default function Navbar({ page, setPage }) {
  return (
    <nav className="sticky top-0 z-50 flex items-center justify-between px-6 h-16
                    border-b border-white/[0.06] bg-bg/80 backdrop-blur-xl">
      <div className="font-display text-xl font-extrabold tracking-tight">
        AXI<span className="text-accent">PAYS</span>
      </div>

      <div className="flex gap-1">
        {['checkout', 'dashboard'].map(p => (
          <button
            key={p}
            onClick={() => setPage(p)}
            className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition-all duration-200
              ${page === p
                ? 'bg-surface-2 text-white'
                : 'text-white/40 hover:text-white/70 hover:bg-surface'
              }`}
          >
            {p}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1.5 text-xs font-semibold text-accent
                      bg-accent/10 px-3 py-1.5 rounded-full">
        <Shield size={12} />
        Secure
      </div>
    </nav>
  )
}
