import React, { useEffect, useState } from 'react'
import { X } from 'lucide-react'

export default function RedirectModal({ url, onClose, onStatusReceived }) {
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchFinalStatus = async () => {
      try {
        const response = await fetch(url)
        const data = await response.json()

        if (data?.status) {
          setTimeout(() => {
            onStatusReceived(data.status)
            onClose()
          }, 1200)
        } else {
          setError('Unexpected payment response')
        }
      } catch (err) {
        setError('Failed to connect to payment gateway')
      }
    }

    fetchFinalStatus()
  }, [url, onClose, onStatusReceived])

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/85 backdrop-blur-lg">
      <div className="glass-card w-[min(92vw,420px)] rounded-2xl p-8 text-center animate-fade-up">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/30 hover:text-white/70"
        >
          <X size={18} />
        </button>

        {!error ? (
          <>
            <div className="w-12 h-12 mx-auto rounded-full border-2 border-surface-3 border-t-accent animate-spin-slow mb-5" />
            <h3 className="text-lg font-semibold text-white mb-2">
              Processing Payment
            </h3>
            <p className="text-sm text-white/40">
              Please wait while we confirm your transaction...
            </p>
          </>
        ) : (
          <>
            <h3 className="text-lg font-semibold text-danger mb-2">
              Payment Error
            </h3>
            <p className="text-sm text-white/40">{error}</p>
          </>
        )}
      </div>
    </div>
  )
}