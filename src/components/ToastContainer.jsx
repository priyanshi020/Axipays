import React from 'react'
import { CheckCircle, XCircle, Info } from 'lucide-react'

const icons = {
  success: <CheckCircle size={16} className="text-success" />,
  error: <XCircle size={16} className="text-danger" />,
  info: <Info size={16} className="text-accent" />,
}

const borders = {
  success: 'border-l-4 border-l-success',
  error: 'border-l-4 border-l-danger',
  info: 'border-l-4 border-l-accent',
}

export default function ToastContainer({ toasts }) {
  return (
    <div className="fixed bottom-6 right-6 z-[400] flex flex-col gap-2.5 pointer-events-none">
      {toasts.map(t => (
        <div
          key={t.id}
          className={`glass-card px-4 py-3.5 flex items-center gap-3 text-sm shadow-2xl
                      animate-fade-up pointer-events-auto max-w-xs ${borders[t.type]}`}
        >
          {icons[t.type]}
          <span className="text-white/80">{t.message}</span>
        </div>
      ))}
    </div>
  )
}
