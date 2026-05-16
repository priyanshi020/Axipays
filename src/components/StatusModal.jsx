import React from 'react'
import { CheckCircle, XCircle, Clock, X } from 'lucide-react'

const configs = {
  success: {
    icon: <CheckCircle size={44} className="text-success" />,
    bg: 'bg-success/10',
    title: 'Payment Successful!',
    msg: 'Your payment has been processed. A confirmation has been sent to your email.',
    titleColor: 'text-success',
  },
  failed: {
    icon: <XCircle size={44} className="text-danger" />,
    bg: 'bg-danger/10',
    title: 'Payment Failed',
    msg: 'Your payment could not be processed. Please check your card details and try again.',
    titleColor: 'text-danger',
  },
  pending: {
    icon: <Clock size={44} className="text-warning" />,
    bg: 'bg-warning/10',
    title: 'Payment Pending',
    msg: 'Your payment is being reviewed. You will be notified once it is confirmed.',
    titleColor: 'text-warning',
  },
}

export default function StatusModal({ status, onClose }) {
  if (!status) return null
  const c = configs[status.toLowerCase()] || configs.pending

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center
                    bg-black/80 backdrop-blur-lg"
      onClick={onClose}
    >
      <div
        className="glass-card w-full max-w-sm mx-4 p-10 text-center
                   animate-fade-up relative"
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/30 hover:text-white/60 transition-colors"
        >
          <X size={18} />
        </button>

        <div className={`w-20 h-20 rounded-full ${c.bg} flex items-center justify-center mx-auto mb-6`}>
          {c.icon}
        </div>

        <h2 className={`font-display text-2xl font-extrabold mb-3 ${c.titleColor}`}>
          {c.title}
        </h2>
        <p className="text-white/50 text-sm leading-relaxed mb-8">{c.msg}</p>

        <button
          onClick={onClose}
          className="w-full py-3 rounded-xl bg-surface-2 hover:bg-surface-3
                     text-white font-semibold text-sm transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  )
}
