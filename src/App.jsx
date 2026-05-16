import React, { useState } from 'react'
import Navbar from './components/Navbar'
import ToastContainer from './components/ToastContainer'
import CheckoutPage from './pages/CheckoutPage'
import DashboardPage from './pages/DashboardPage'
import { useToast } from './hooks/useToast'

export default function App() {
  const [page, setPage] = useState('checkout')
  const { toasts, toast } = useToast()

  return (
    <div className="min-h-screen bg-bg font-sans">
      <Navbar page={page} setPage={setPage} />

      {page === 'checkout' && <CheckoutPage toast={toast} />}
      {page === 'dashboard' && <DashboardPage toast={toast} />}

      <ToastContainer toasts={toasts} />
    </div>
  )
}
