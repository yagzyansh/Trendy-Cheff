import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { sendChefEmail, sendCustomerEmail } from '../lib/email'
import { ArrowLeft, ArrowRight, CheckCircle, Loader2, Plus, Minus, Send } from 'lucide-react'
import toast from 'react-hot-toast'

const CATEGORY_LABELS = {
  indo_chinese: 'Indo Chinese',
  main_course_non_veg: 'Main Course – Non Veg',
  main_course_veg: 'Main Course – Veg',
  rice: 'Rice',
  salad: 'Salad',
  italian: 'Italian',
  appetizers_veg: 'Appetizers – Veg',
  appetizers_non_veg: 'Appetizers – Non Veg',
}

export default function Catering() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [cart, setCart] = useState({})
  const [sizes, setSizes] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [placed, setPlaced] = useState(false)
  const [orderId, setOrderId] = useState(null)
  const [tipPercent, setTipPercent] = useState(18)
  const [customTip, setCustomTip] = useState('')

  const [form, setForm] = useState({
    name: '', email: '', phone: '',
    date: '', time: '',
    type: 'pickup', address: '', notes: '',
    payment: 'cash_on_pickup',
  })

  const today = new Date().toISOString().split('T')[0]

  const { data: menuItems = [] } = useQuery({
    queryKey: ['menu-items-catering'],
    queryFn: async () => {
      const { data } = await supabase.from('menu_items').select('*').eq('is_available', true).order('sort_order')
      return data || []
    },
  })

  const grouped = Object.entries(CATEGORY_LABELS).map(([key, label]) => ({
    key, label,
    items: menuItems.filter(i => i.category === key),
  })).filter(g => g.items.length > 0)

  const cartItems = Object.values(cart)
  const foodTotal = cartItems.reduce((s, i) => s + i.price * i.quantity, 0)
  const tipAmt = tipPercent === 'custom' ? parseFloat(customTip) || 0 : Math.round(foodTotal * tipPercent / 100 * 100) / 100
  const grandTotal = foodTotal + tipAmt

  const getKey = (item, size) => size ? `${item.id}_${size}` : item.id
  const getPrice = (item, size) => item.price_per_piece ? item.price_per_piece : size === 'large' ? item.price_large : item.price_medium

  const addItem = (item, size) => {
    const key = getKey(item, size)
    const price = getPrice(item, size)
    setCart(prev => ({
      ...prev,
      [key]: prev[key]
        ? { ...prev[key], quantity: prev[key].quantity + 1 }
        : { ...item, price, size: size || null, quantity: 1 }
    }))
  }

  const removeItem = (key) => {
    setCart(prev => {
      if (!prev[key]) return prev
      if (prev[key].quantity <= 1) { const n = { ...prev }; delete n[key]; return n }
      return { ...prev, [key]: { ...prev[key], quantity: prev[key].quantity - 1 } }
    })
  }

  const validateStep1 = () => {
    if (!form.name || !form.phone || !form.email) { toast.error('Please fill in all contact details'); return false }
    if (!form.date || !form.time) { toast.error('Please select a date and time'); return false }
    if (form.type === 'delivery' && !form.address) { toast.error('Please enter a delivery address'); return false }
    return true
  }

  const handleSubmit = async () => {
    if (cartItems.length === 0) { toast.error('Please add at least one item'); return }
    setSubmitting(true)
    try {
      const orderData = {
        customer_name: form.name,
        customer_email: form.email,
        customer_phone: form.phone,
        order_type: form.type,
        delivery_address: form.type === 'delivery' ? form.address : null,
        requested_date: form.date,
        requested_time: form.time,
        items: cartItems.map(i => ({ id: i.id, name: i.name, price: i.price, quantity: i.quantity, size: i.size || null })),
        subtotal: foodTotal,
        delivery_fee: 0,
        tip_amount: tipAmt,
        total_amount: grandTotal,
        payment_method: form.payment,
        notes: `[CATERING ORDER] ${form.notes || ''}`,
        status: 'pending',
      }

      const { data, error } = await supabase.from('orders').insert(orderData).select().single()
      if (error) throw error
      setOrderId(data.id)
      await Promise.allSettled([sendChefEmail(data), sendCustomerEmail(data)])
      setPlaced(true)
      toast.success('Catering order placed! 🎉')
    } catch (err) {
      console.error(err)
      toast.error('Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (placed) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-orange-50/30 to-white flex items-center justify-center p-6">
        <div className="text-center max-w-md w-full">
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-3xl font-black text-gray-900 mb-2">Catering Order Placed! 🎉</h1>
          <p className="text-gray-500 mb-6">Order #{orderId?.slice(0,8).toUpperCase()} · Confirmation sent to {form.email}</p>
          <div className="bg-orange-50 rounded-2xl p-6 mb-6 text-left space-y-2">
            <p className="font-bold text-gray-900">📅 {form.date} at {form.time}</p>
            <p className="text-gray-600">{form.type === 'delivery' ? `🚚 ${form.address}` : '🏠 Pickup'}</p>
            <p className="font-black text-orange-600 text-lg">Total: ${grandTotal.toFixed(2)}</p>
          </div>
          <button onClick={() => navigate('/')} className="w-full bg-orange-500 hover:bg-orange-600 text-white rounded-full py-4 font-bold transition-colors">
            Back to Home
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50/40 to-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-400 py-12 px-6">
        <div className="container mx-auto max-w-4xl">
          <button onClick={() => navigate('/')} className="flex items-center gap-2 text-white/80 hover:text-white mb-4 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <h1 className="text-4xl font-black text-white mb-2">Catering Order</h1>
          <p className="text-orange-100">Fresh, chef-prepared food for your event or gathering.</p>
          {/* Steps */}
          <div className="flex items-center gap-2 mt-6 flex-wrap">
            {['Schedule & Details', 'Choose Food', 'Review & Submit'].map((label, i) => (
              <React.Fragment key={i}>
                <button onClick={() => step > i + 1 && setStep(i + 1)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all ${step === i+1 ? 'bg-white text-orange-600' : step > i+1 ? 'bg-white/30 text-white hover:bg-white/40 cursor-pointer' : 'bg-white/10 text-white/50 cursor-default'}`}>
                  {step > i+1 ? <CheckCircle className="w-4 h-4" /> : <span className="w-4 h-4 rounded-full bg-current opacity-60 flex items-center justify-center text-xs" style={{color:'inherit'}}>{i+1}</span>}
                  {label}
                </button>
                {i < 2 && <ArrowRight className="w-4 h-4 text-white/40" />}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-4xl px-6 py-10">

        {/* ── Step 1 ── */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="bg-white shadow-lg rounded-2xl p-6">
              <h2 className="text-lg font-black text-gray-900 mb-5">Pick a Date & Time</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Date *</label>
                  <input type="date" value={form.date} min={today} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} className="input" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Time *</label>
                  <select value={form.time} onChange={e => setForm(p => ({ ...p, time: e.target.value }))} className="input">
                    <option value="">Select time...</option>
                    {['10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00'].map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-white shadow-lg rounded-2xl p-6">
              <h2 className="text-lg font-black text-gray-900 mb-5">Pickup or Delivery?</h2>
              <div className="grid sm:grid-cols-2 gap-4 mb-4">
                {[['pickup','🏠 Pickup','Pick up from Chef Yogesh directly.'],['delivery','🚚 Delivery','We deliver to your location.']].map(([val,label,desc]) => (
                  <button key={val} onClick={() => setForm(p => ({ ...p, type: val }))}
                    className={`p-5 rounded-2xl border-2 text-left transition-all ${form.type === val ? 'border-orange-500 bg-orange-50' : 'border-gray-200 hover:border-orange-200'}`}>
                    <p className="font-bold text-gray-900 mb-1">{label}</p>
                    <p className="text-sm text-gray-500">{desc}</p>
                  </button>
                ))}
              </div>
              {form.type === 'delivery' && (
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Delivery Address *</label>
                  <textarea value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))}
                    placeholder="Full delivery address..." className="input min-h-[80px] resize-none" />
                </div>
              )}
            </div>

            <div className="bg-white shadow-lg rounded-2xl p-6">
              <h2 className="text-lg font-black text-gray-900 mb-5">Your Details</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Full Name *</label>
                  <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="John Doe" className="input" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">Phone *</label>
                  <input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} placeholder="(555) 123-4567" className="input" />
                </div>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Email * (for confirmation)</label>
                <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="john@example.com" className="input" />
              </div>
              <div className="mt-4">
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Special Requests</label>
                <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
                  placeholder="Allergies, dietary needs, event details..." className="input min-h-[80px] resize-none" />
              </div>
            </div>

            <button onClick={() => { if (validateStep1()) setStep(2) }}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white rounded-full py-4 text-lg font-black transition-colors flex items-center justify-center gap-2">
              Continue to Menu <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* ── Step 2 ── */}
        {step === 2 && (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <button onClick={() => setStep(1)} className="flex items-center gap-2 text-gray-600 font-semibold hover:text-gray-900">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <div className="text-right">
                <p className="text-sm text-gray-500">{cartItems.length} item type{cartItems.length !== 1 ? 's' : ''} selected</p>
                <p className="font-black text-orange-600">${foodTotal.toFixed(2)}</p>
              </div>
            </div>

            {grouped.map(({ key, label, items }) => (
              <div key={key}>
                <h3 className="text-lg font-black text-gray-800 mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full" /> {label}
                </h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  {items.map(item => {
                    const hasSizes = item.price_medium && item.price_large
                    const sel = sizes[item.id] || (hasSizes ? 'medium' : null)
                    const key2 = getKey(item, sel)
                    const qty = cart[key2]?.quantity || 0
                    return (
                      <div key={item.id} className={`p-3 rounded-xl border-2 transition-all ${qty > 0 ? 'border-orange-400 bg-orange-50' : 'border-gray-100 bg-white'}`}>
                        <div className="flex gap-3 mb-2">
                          <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                            {item.image_url ? <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-3xl">🍽️</div>}
                          </div>
                          <div className="flex-1">
                            <p className="font-bold text-gray-900 text-sm">{item.name}</p>
                            {item.price_per_piece && <p className="text-orange-600 font-bold text-sm">${item.price_per_piece.toFixed(2)}/pc</p>}
                            {hasSizes && <p className="text-orange-600 font-bold text-sm">${item.price_medium.toFixed(2)} / ${item.price_large.toFixed(2)}</p>}
                          </div>
                        </div>
                        {hasSizes && (
                          <div className="flex gap-1.5 mb-2">
                            {['medium','large'].map(s => (
                              <button key={s} onClick={() => setSizes(p => ({ ...p, [item.id]: s }))}
                                className={`flex-1 py-1.5 rounded-lg border text-xs font-bold transition-all ${sel === s ? 'bg-orange-500 text-white border-orange-500' : 'border-gray-200 text-gray-600 hover:border-orange-300'}`}>
                                {s === 'medium' ? (item.medium_label || 'Medium') : (item.large_label || 'Large')} — ${s === 'medium' ? item.price_medium.toFixed(2) : item.price_large.toFixed(2)}
                              </button>
                            ))}
                          </div>
                        )}
                        <div className="flex items-center justify-end gap-2">
                          {qty > 0 ? (
                            <div className="flex items-center gap-2">
                              <button onClick={() => removeItem(key2)} className="w-7 h-7 bg-orange-100 hover:bg-orange-200 text-orange-700 rounded-full flex items-center justify-center"><Minus className="w-3 h-3" /></button>
                              <span className="w-6 text-center font-black text-sm">{qty}</span>
                              <button onClick={() => addItem(item, sel)} className="w-7 h-7 bg-orange-500 hover:bg-orange-600 text-white rounded-full flex items-center justify-center"><Plus className="w-3 h-3" /></button>
                            </div>
                          ) : (
                            <button onClick={() => addItem(item, sel)} className="px-4 py-1.5 bg-orange-500 hover:bg-orange-600 text-white rounded-full text-xs font-bold">Add</button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}

            {cartItems.length > 0 && (
              <div className="sticky bottom-4">
                <button onClick={() => setStep(3)} className="w-full bg-orange-500 hover:bg-orange-600 text-white rounded-full py-4 text-lg font-black shadow-xl shadow-orange-200 transition-colors flex items-center justify-center gap-2">
                  Review Order ({cartItems.reduce((s,i) => s+i.quantity, 0)} items) — ${foodTotal.toFixed(2)} <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* ── Step 3 ── */}
        {step === 3 && (
          <div className="space-y-6">
            <button onClick={() => setStep(2)} className="flex items-center gap-2 text-gray-600 font-semibold hover:text-gray-900">
              <ArrowLeft className="w-4 h-4" /> Edit Items
            </button>

            <div className="bg-white shadow-lg rounded-2xl p-6">
              <h2 className="text-xl font-black text-gray-900 mb-5">Order Summary</h2>
              <div className="grid sm:grid-cols-2 gap-4 text-sm mb-5">
                <div><p className="text-gray-500 mb-1">Customer</p><p className="font-bold">{form.name}</p><p className="text-gray-600">{form.phone}</p><p className="text-gray-600">{form.email}</p></div>
                <div><p className="text-gray-500 mb-1">Schedule</p><p className="font-bold">{form.date} at {form.time}</p><p className="text-gray-600 capitalize">{form.type}</p>{form.type === 'delivery' && <p className="text-gray-500 text-xs">{form.address}</p>}</div>
              </div>
              <div className="border-t pt-4 space-y-2 mb-4">
                {cartItems.map(item => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-800">{item.name}{item.size ? ` (${item.size})` : ''} ×{item.quantity}</span>
                    <span className="font-bold">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              {/* Tip */}
              <div className="border-t pt-4 mb-4">
                <p className="text-sm font-black text-gray-800 mb-3">Add a Tip for Chef Yogesh</p>
                <div className="flex gap-2 flex-wrap mb-2">
                  {[10, 15, 18, 20, 'custom'].map(p => (
                    <button key={p} onClick={() => { setTipPercent(p); if (p !== 'custom') setCustomTip('') }}
                      className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-bold transition-all ${tipPercent === p ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-gray-200 text-gray-600 hover:border-orange-300'}`}>
                      {p === 'custom' ? 'Custom' : `${p}%`}
                      {p !== 'custom' && <span className="block text-xs font-normal">${(foodTotal * p / 100).toFixed(2)}</span>}
                    </button>
                  ))}
                </div>
                {tipPercent === 'custom' && (
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-bold">$</span>
                    <input type="number" min="0" step="0.50" value={customTip} onChange={e => setCustomTip(e.target.value)} placeholder="0.00" className="input pl-7" />
                  </div>
                )}
              </div>

              <div className="border-t pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-gray-600"><span>Food Subtotal</span><span>${foodTotal.toFixed(2)}</span></div>
                {tipAmt > 0 && <div className="flex justify-between text-gray-600"><span>Tip</span><span>+${tipAmt.toFixed(2)}</span></div>}
                <div className="flex justify-between text-xl font-black text-gray-900 pt-2 border-t">
                  <span>Grand Total</span><span className="text-orange-600">${grandTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <button onClick={handleSubmit} disabled={submitting}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white rounded-full py-4 text-lg font-black transition-colors flex items-center justify-center gap-2">
              {submitting ? <><Loader2 className="w-5 h-5 animate-spin" /> Placing Order...</> : <><Send className="w-5 h-5" /> Place Catering Order</>}
            </button>
            <p className="text-center text-xs text-gray-400">Chef Yogesh will contact you to confirm your booking.</p>
          </div>
        )}
      </div>
    </div>
  )
}
