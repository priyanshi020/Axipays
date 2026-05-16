import React, { useState, useEffect, useMemo } from 'react'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  ArcElement, Tooltip, Legend, Filler,
} from 'chart.js'
import { Line, Doughnut } from 'react-chartjs-2'
import { Search, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react'
import StatCard from '../components/StatCard'
import { fetchTransactions } from '../utils/api'
import { maskCardNumber, formatAmount } from '../utils/helpers'

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  ArcElement, Tooltip, Legend, Filler
)

const PAGE_SIZE = 15
const CHART_COLORS = ['#4f8ef7', '#7c5cfc', '#22d98f', '#f7c355', '#f7556b', '#4fd9f7']

function StatusBadge({ status }) {
  const s = (status || 'pending').toLowerCase()
  const cls = {
    success: 'badge-success',
    failed: 'badge-failed',
    pending: 'badge-pending',
  }[s] || 'badge-pending'
  return (
    <span className={cls}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {s.charAt(0).toUpperCase() + s.slice(1)}
    </span>
  )
}

function SkeletonRow() {
  return (
    <tr className="border-b border-white/[0.04]">
      {Array(8).fill(0).map((_, i) => (
        <td key={i} className="px-5 py-4">
          <div className="shimmer-line h-3 rounded w-full" style={{ width: `${60 + Math.random() * 40}%` }} />
        </td>
      ))}
    </tr>
  )
}

export default function DashboardPage({ toast }) {
  const [txns, setTxns] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [refreshing, setRefreshing] = useState(false)

  const load = async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true)
    else setLoading(true)
    try {
      const data = await fetchTransactions(1, 100)
      setTxns(data.transactions || data.data || data || [])
    } catch {
      toast('Failed to load transactions', 'error')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => { load() }, [])

  const stats = useMemo(() => {
    const success = txns.filter(t => t.status?.toLowerCase() === 'success')
    const successVol = success.reduce((s, t) => s + parseFloat(t.amount || 0), 0)
    const failedPending = txns.filter(t =>
      ['failed', 'pending'].includes(t.status?.toLowerCase())
    ).length
    return { total: txns.length, successVol, successCount: success.length, failedPending }
  }, [txns])

  const statusCounts = useMemo(() => {
    const c = { Success: 0, Failed: 0, Pending: 0 }
    txns.forEach(t => {
      const s = t.status ? (t.status.charAt(0).toUpperCase() + t.status.slice(1).toLowerCase()) : 'Pending'
      c[s] = (c[s] || 0) + 1
    })
    return c
  }, [txns])

  const currencyCounts = useMemo(() => {
    const c = {}
    txns.forEach(t => { const k = t.currency || 'USD'; c[k] = (c[k] || 0) + 1 })
    return c
  }, [txns])

  const volumeByDate = useMemo(() => {
    const m = {}
    txns.forEach(t => {
      const d = t.createdAt
        ? new Date(t.createdAt).toLocaleDateString('en', { month: 'short', day: 'numeric' })
        : 'Unknown'
      m[d] = (m[d] || 0) + parseFloat(t.amount || 0)
    })
    const sorted = Object.entries(m).slice(-14)
    return { labels: sorted.map(x => x[0]), values: sorted.map(x => x[1]) }
  }, [txns])

  const filtered = useMemo(() => {
    if (!search.trim()) return txns
    const s = search.toLowerCase()
    return txns.filter(t => JSON.stringify(t).toLowerCase().includes(s))
  }, [txns, search])
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  console.log('==>paginated', paginated)
  const handleSearch = (v) => { setSearch(v); setPage(1) }

  const chartDefaults = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
  }
  const gridColor = 'rgba(255,255,255,0.04)'
  const tickFont = { size: 10, family: 'DM Sans' }

  return (
    <div className="min-h-[calc(100vh-64px)] py-8 px-4">
      <div className="max-w-[1280px] mx-auto animate-fade-up">

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight">
              Transaction Dashboard
            </h1>
            <p className="text-white/35 text-sm mt-1">Real-time payment activity</p>
          </div>
          <button
            onClick={() => load(true)}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 rounded-xl glass-card
                       text-sm text-white/50 hover:text-white transition-colors"
          >
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard label="Total Transactions" value={stats.total} note="All time" color="blue" />
          <StatCard
            label="Success Volume"
            value={`$${stats.successVol.toLocaleString('en', { maximumFractionDigits: 0 })}`}
            note="Successful payments"
            color="green"
          />
          <StatCard label="Success Count" value={stats.successCount} note="Completed" color="purple" />
          <StatCard label="Failed + Pending" value={stats.failedPending} note="Needs attention" color="red" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6 w-full">
          <div className="glass-card p-5 min-w-0 lg:col-span-2">
            <p className="text-sm font-semibold text-white mb-0.5">Volume Over Time</p>
            <p className="text-xs text-white/35 mb-5">Transaction amounts by date</p>
            <div className="h-48 w-full relative">
              <Line
                data={{
                  labels: volumeByDate.labels,
                  datasets: [{
                    label: 'Volume',
                    data: volumeByDate.values,
                    borderColor: '#4f8ef7',
                    backgroundColor: 'rgba(79,142,247,0.08)',
                    borderWidth: 2,
                    pointRadius: 3,
                    pointBackgroundColor: '#4f8ef7',
                    tension: 0.4,
                    fill: true,
                  }],
                }}
                options={{
                  ...chartDefaults,
                  scales: {
                    x: { grid: { color: gridColor }, ticks: { font: tickFont, color: '#555c75' } },
                    y: { grid: { color: gridColor }, ticks: { font: tickFont, color: '#555c75' } },
                  },
                }}
              />
            </div>
          </div>

          <div className="glass-card p-5 min-w-0">
            <p className="text-sm font-semibold text-white mb-0.5">Status</p>
            <p className="text-xs text-white/35 mb-5">Breakdown by status</p>
            <div className="h-48 w-full relative">
              <Doughnut
                data={{
                  labels: ['Success', 'Failed', 'Pending'],
                  datasets: [{
                    data: [statusCounts.Success, statusCounts.Failed, statusCounts.Pending],
                    backgroundColor: ['rgba(34,217,143,0.75)', 'rgba(247,85,107,0.75)', 'rgba(247,195,85,0.75)'],
                    borderWidth: 0, hoverOffset: 8,
                  }],
                }}
                options={{
                  ...chartDefaults,
                  cutout: '68%',
                  plugins: {
                    legend: {
                      display: true,
                      position: 'bottom',
                      labels: {
                        padding: 6,
                        font: {
                          size: 8,
                          family: 'DM Sans',
                        },
                        boxWidth: 8,
                        color: '#8b91a8',
                      },
                    },
                  },
                }}
              />
            </div>
          </div>

          <div className="glass-card p-5 min-w-0">
            <p className="text-sm font-semibold text-white mb-0.5">Currencies</p>
            <p className="text-xs text-white/35 mb-5">Distribution</p>
            <div className="h-48 w-full relative">
              <Doughnut
                data={{
                  labels: Object.keys(currencyCounts),
                  datasets: [{
                    data: Object.values(currencyCounts),
                    backgroundColor: Object.keys(currencyCounts).map((_, i) => CHART_COLORS[i % CHART_COLORS.length]),
                    borderWidth: 0, hoverOffset: 8,
                  }],
                }}
                options={{
                  ...chartDefaults,
                  cutout: '68%',
                  plugins: {
                    legend: {
                      display: true, position: 'bottom',
                      labels: { padding: 12, font: { size: 10, family: 'DM Sans' }, color: '#8b91a8', boxWidth: 10 },
                    },
                  },
                }}
              />
            </div>
          </div>
        </div>

        <div className="glass-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4
                          border-b border-white/[0.06]">
            <div>
              <p className="font-semibold text-sm">Transaction History</p>
              <p className="text-xs text-white/35 mt-0.5">
                {filtered.length} of {txns.length} records
              </p>
            </div>
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
              <input
                type="text"
                placeholder="Search transactions..."
                value={search}
                onChange={e => handleSearch(e.target.value)}
                className="input-field pl-8 w-56 text-xs py-2.5"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px]">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  {['Order ID', 'Card Number', 'Email', 'Expiry', 'CVC', 'Amount', 'Currency', 'Status']
                    .map(h => (
                      <th key={h} className="text-left px-5 py-3 text-[10px] font-semibold
                                              uppercase tracking-widest text-white/30">
                        {h}
                      </th>
                    ))}
                </tr>
              </thead>
              <tbody>
                {loading
                  ? Array(8).fill(0).map((_, i) => <SkeletonRow key={i} />)
                  : paginated.length === 0
                    ? (
                      <tr>
                        <td colSpan={8} className="text-center py-16 text-white/25 text-sm">
                          No transactions found
                        </td>
                      </tr>
                    )
                    : paginated.map((t, i) => (
                      <tr key={t.orderId || i}
                        className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                        <td className="px-5 py-4 font-mono text-xs text-white/70">{t.orderId || '–'}</td>
                        <td className="px-5 py-4 font-mono text-xs text-white/60 tracking-wider">
                          {maskCardNumber(t.cardNumber)}
                        </td>
                        <td className="px-5 py-4 text-xs text-white/60">{t.email || '–'}</td>
                        <td className="px-5 py-4 font-mono text-xs text-white/60">
                          {t.expiryMonth || '??'} / {t.expiryYear || '????'}
                        </td>
                        <td className="px-5 py-4 font-mono text-xs text-white/40">***</td>  
                        <td className="px-5 py-4 font-mono text-xs text-white">
                          {formatAmount(t.amount, t.currency)}
                        </td>
                        <td className="px-5 py-4 text-xs text-white/60">{t.currency || '–'}</td>
                        <td className="px-5 py-4">
                          <StatusBadge status={t.status} />
                        </td>
                      </tr>
                    ))
                }
              </tbody>
            </table>
          </div>

          {!loading && filtered.length > PAGE_SIZE && (
            <div className="flex items-center justify-between px-6 py-4
                            border-t border-white/[0.06]">
              <p className="text-xs text-white/30">
                Page {page} of {totalPages} · {filtered.length} records
              </p>
              <div className="flex gap-1.5">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-2 rounded-lg glass-card text-white/40 hover:text-white
                             disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft size={14} />
                </button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const start = Math.max(1, Math.min(page - 2, totalPages - 4))
                  const n = start + i
                  return (
                    <button
                      key={n}
                      onClick={() => setPage(n)}
                      className={`w-8 h-8 rounded-lg text-xs font-medium transition-all
                        ${n === page
                          ? 'bg-accent text-white'
                          : 'glass-card text-white/40 hover:text-white'
                        }`}
                    >
                      {n}
                    </button>
                  )
                })}
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="p-2 rounded-lg glass-card text-white/40 hover:text-white
                             disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
