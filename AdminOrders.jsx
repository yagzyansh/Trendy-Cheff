import React, { useState, useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { format } from 'date-fns'
import { Package, ChefHat, Loader2, ChevronDown, ChevronUp, Phone, Mail, Clock } from 'lucide-react'
import toast from 'react-hot-toast'

const STATUS = {
  pending:   { label: 'Pending',   color: 'bg-yellow-100 text-yellow-800 border-yellow-200', dot: 'bg-yellow-400' },
  confirmed: { label: 'Confirmed', color: 'bg-blue-100 text-blue-800 border-blue-200',       dot: 'bg-blue-500' },
  preparing: { label: 'Preparing', color: 'bg-orange-100 text-orange-800 border-orange-200', dot: 'bg-orange-500' },
  ready:     { label: 'Ready',     color: 'bg-green-100 text-green-800 border-green-200',    dot: 'bg-green-500' },
  completed: { label: 'Completed', color: 'bg-gray-100 text-gray-600 border-gray-200',       dot: 'bg-gray-400' },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700 border-red-200',          dot: 'bg-red-400' },
}

const NEXT = { pending: ['confirmed','cancelled'], confirmed: ['preparing','cancelled'], preparing: ['ready','cancelled'], ready: ['completed'] }

export default function AdminOrders() {
  const qc = useQueryClient()
  const [filter, setFilter] = useState('active')
  const [updating, setUpdating] = useState(null)

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: async () => {
      const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(100)
      if (error) throw error
      return data
    },
    refetchInterval: 30000, // refresh every 30s
  })

  // Real-time subscription
  useEffect(() => {
    const channel = supabase.channel('orders-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        qc.invalidateQueries({ queryKey: ['admin-orders'] })
        toast.success('🍽️ New order received!')
      })
      .subscribe()
    return () => supabase.removeChannel(channel)
  }, [qc])

  const activeStatuses = ['pending','confirmed','preparing','ready']
  const displayed = filter === 'active' ? orders.filter(o => activeStatuses.includes(o.status)) : orders
  const pendingCount = orders.filter(o => o.status === 'pending').length

  const updateStatus = async (id, status) => {
    setUpdating(id)
    const { error } = await supabase.from('orders').update({ status, updated_at: new Date().toISOString() }).eq('id', id)
    if (error) { toast.error('Failed to update status'); } else { qc.invalidateQueries({ queryKey: ['admin-orders'] }); toast.success(`Marked as ${status}`) }
    setUpdating(null)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-400 py-10 px-6">
        <div className="container mx-auto max-w-5xl flex items-center justify-between">
          <div className="flex items-center gap-3 text-white">
            <Package className="w-8 h-8" />
            <div>
              <h1 className="text-3xl font-black">Live Orders</h1>
              <p className="text-orange-100">Real-time order management</p>
            </div>
            {pendingCount > 0 && (
              <span className="ml-2 bg-white text-orange-600 font-black text-sm px-3 py-1 rounded-full animate-pulse">
                {pendingCount} new
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-5xl px-6 py-8">
        {/* Filter */}
        <div className="flex gap-2 mb-6">
          {[['active', `Active (${orders.filter(o => activeStatuses.includes(o.status)).length})`], ['all', `All (${orders.length})`]].map(([val, label]) => (
            <button key={val} onClick={() => setFilter(val)}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${filter === val ? 'bg-orange-500 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-orange-300'}`}>
              {label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 text-orange-400 animate-spin" /></div>
        ) : displayed.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-16 text-center">
            <ChefHat className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400">No {filter === 'active' ? 'active' : ''} orders yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {['pending','confirmed','preparing','ready','completed','cancelled'].map(status => {
              const group = displayed.filter(o => o.status === status)
              if (!group.length) return null
              const cfg = STATUS[status]
              return (
                <div key={status}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`} />
                    <h2 className="font-bold text-gray-600 text-xs uppercase tracking-widest">{cfg.label} ({group.length})</h2>
                  </div>
                  <div className="space-y-2">
                    {group.map(order => (
                      <OrderCard key={order.id} order={order} cfg={cfg} onUpdate={updateStatus} isUpdating={updating === order.id} />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function OrderCard({ order, cfg, onUpdate, isUpdating }) {
  const [open, setOpen] = useState(order.status === 'pending')
  const next = NEXT[order.status] || []

  return (
    <div className={`bg-white rounded-2xl border-2 shadow-sm ${order.status === 'pending' ? 'border-yellow-300' : 'border-gray-100'}`}>
      <button onClick={() => setOpen(o => !o)} className="w-full p-4 flex items-center gap-3 text-left">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-black text-gray-900">{order.customer_name}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full border font-semibold ${cfg.color}`}>{cfg.label}</span>
            <span className="text-orange-600 font-black">${parseFloat(order.total_amount).toFixed(2)}</span>
          </div>
          <div className="flex items-center gap-3 mt-1 text-xs text-gray-400 flex-wrap">
            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{order.requested_date} at {order.requested_time}</span>
            <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{order.customer_phone}</span>
            <span className="text-gray-300">#{order.id.slice(0,8).toUpperCase()}</span>
          </div>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
      </button>

      {open && (
        <div className="px-4 pb-4 border-t border-gray-50 pt-3 space-y-3">
          {/* Items */}
          {order.items?.length > 0 && (
            <div className="space-y-1">
              {order.items.map((item, i) => (
                <div key={i} className="flex justify-between text-sm text-gray-700">
                  <span>{item.name}{item.size ? ` (${item.size})` : ''} ×{item.quantity}</span>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}

          {/* Info */}
          <div className="text-xs text-gray-400 space-y-1">
            <p className="flex items-center gap-1"><Mail className="w-3 h-3" />{order.customer_email}</p>
            <p>{order.order_type === 'delivery' ? `🚚 ${order.delivery_address}` : '🏠 Pickup'}</p>
            {order.tip_amount > 0 && <p>Tip: ${parseFloat(order.tip_amount).toFixed(2)}</p>}
            {order.notes && <p className="text-gray-500 italic">"{order.notes}"</p>}
          </div>

          {/* Actions */}
          {next.length > 0 && (
            <div className="flex gap-2 flex-wrap pt-1">
              {next.map(s => (
                <button key={s} disabled={isUpdating} onClick={() => onUpdate(order.id, s)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors disabled:opacity-50 ${s === 'cancelled' ? 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100' : 'bg-orange-500 hover:bg-orange-600 text-white'}`}>
                  {isUpdating ? <Loader2 className="w-3 h-3 animate-spin inline" /> : STATUS[s]?.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
