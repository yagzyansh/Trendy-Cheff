import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { sendChefEmail, sendCustomerEmail } from '../lib/email'
import { ChefHat, ShoppingBag, CheckCircle, Loader2, ArrowLeft, User, Phone, Mail, Calendar, Clock, MapPin, CreditCard, FileText, Truck, Home } from 'lucide-react'
import toast from 'react-hot-toast'

const PAYMENT_METHODS = [
  { value: 'cash_on_pickup', label: 'Cash on Pickup', emoji: '💵' },
  { value: 'credit_card', label: 'Credit Card', emoji: '💳' },
  { value: 'debit_card', label: 'Debit Card', emoji: '🏦' },
  { value: 'e_transfer', label: 'E-Transfer', emoji: '📱' },
]

const TIME_SLOTS = ['11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00','21:00']

export default function Checkout({ cart, clearCart }) {
  const navigate = useNavigate()
  const [isDelivery, setIsDelivery] = useState(false)
  const [tipPercent, setTipPercent] = useState(18)
  const [customTip, setCustomTip] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [placed, setPlaced] = useState(false)
  const [orderId, setOrderId] = useState(null)

  const [form, setForm] = useState({
    name: '', email: '', phone: '',
    date: '', time: '',
    address: '', pickup_notes: '',
    payment: 'cash_on_pickup', notes: '',
  })

  const today = new Date().toISOString().split('T')[0]
  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0)
  const deliveryFee = isDelivery ? 5 : 0
  const tipAmt = tipPercent === 'custom'
    ? parseFloat(customTip) || 0
    : Math.round(subtotal * tipPercent / 100 * 100) / 100
  const total = subtotal + deliveryFee + tipAmt

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const validate = () => {
    if (!form.name.trim()) { toast.error('Please enter your name'); return false }
    if (!form.phone.trim()) { toast.error('Please enter your phone number'); return false }
    if (!form.email.trim()) { toast.error('Please enter your email'); return false }
    if (!form.date) { toast.error('Please select a date'); return false }
    if (!form.time) { toast.error('Please select a time'); return false }
    if (isDelivery && !form.address.trim()) { toast.error('Please enter delivery address'); return false }
    if (cart.length === 0) { toast.error('Your cart is empty'); return false }
    return true
  }

  const handleSubmit = async () => {
    if (!validate()) return
    setSubmitting(true)
    try {
      const orderData = {
        customer_name: form.name,
        customer_email: form.email,
        customer_phone: form.phone,
        order_type: isDelivery ? 'delivery' : 'pickup',
        delivery_address: isDelivery ? form.address : null,
        requested_date: form.date,
        requested_time: form.time,
        items: cart.map(i => ({ id: i.id, name: i.name, price: i.price, quantity: i.quantity, size: i.size || null })),
        subtotal,
        delivery_fee: deliveryFee,
        tip_amount: tipAmt,
        total_amount: total,
        payment_method: form.payment,
        notes: [form.notes, !isDelivery && form.pickup_notes ? `Pickup notes: ${form.pickup_notes}` : ''].filter(Boolean).join('\n') || null,
        status: 'pending',
      }

      const { data, error } = await supabase.from('orders').insert(orderData).select().single()
      if (error) throw error

      setOrderId(data.id)

      // Send emails in parallel (non-blocking)
      await Promise.allSettled([
        sendChefEmail(data),
        sendCustomerEmail(data),
      ])

      clearCart()
      setPlaced(true)
      toast.success('Order placed successfully! 🎉')
    } catch (err) {
      console.error(err)
      toast.error('Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (cart.length === 0 && !placed) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <ShoppingBag className="w-20 h-20 text-gray-200 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
          <p className="text-gray-500 mb-6">Add some delicious items from our menu first!</p>
          <button onClick={() => navigate('/menu')} className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-full font-semibold transition-colors">
            Browse Menu
          </button>
        </div>
      </div>
    )
  }

  if (placed) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-orange-50/30 to-white flex items-center justify-center p-6">
        <div className="text-center max-w-md w-full">
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-3xl font-black text-gray-900 mb-2">Order Confirmed! 🎉</h1>
          <p className="text-gray-500 mb-1">Order ID: <span className="font-bold text-gray-900">#{orderId?.slice(0,8).toUpperCase()}</span></p>
          <p className="text-gray-500 mb-8 text-sm">A confirmation email has been sent to <strong>{form.email}</strong></p>
          <div className="bg-orange-50 rounded-2xl p-6 mb-8 text-left space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
                <ChefHat className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="font-bold text-gray-900">Chef Yogesh Dua</p>
                <p className="text-sm text-gray-500">Has been notified and will contact you to confirm</p>
              </div>
            </div>
            <div className="pt-2 border-t border-orange-100 space-y-1 text-sm text-gray-600">
              <p>📅 {form.date} at {form.time}</p>
              <p>{isDelivery ? `🚚 Delivery to: ${form.address}` : '🏠 Pickup'}</p>
              <p className="font-bold text-orange-600 text-base">Total: ${total.toFixed(2)}</p>
            </div>
          </div>
          <button onClick={() => navigate('/')} className="w-full bg-orange-500 hover:bg-orange-600 text-white rounded-full py-4 font-bold transition-colors">
            Back to Home
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-orange-50/20 to-white">
      <div className="bg-white border-b sticky top-20 z-40">
        <div className="container mx-auto px-6 py-4">
          <button onClick={() => navigate('/menu')} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Menu
          </button>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-6xl">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-black text-gray-900 mb-3">Complete Your Order</h1>
          <p className="text-gray-500">Chef Yogesh will prepare your food fresh for your chosen time.</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2 space-y-6">

            {/* Customer info */}
            <Section title="Your Details" icon={<User className="w-5 h-5 text-orange-500" />}>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Full Name *">
                  <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="John Doe"
                    className="input" required />
                </Field>
                <Field label="Phone Number *">
                  <input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="(555) 123-4567"
                    className="input" required />
                </Field>
              </div>
              <Field label="Email Address * (for confirmation)">
                <input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="john@example.com"
                  className="input" required />
              </Field>
            </Section>

            {/* Pickup / Delivery */}
            <Section title="Order Type" icon={<Truck className="w-5 h-5 text-orange-500" />}>
              <div className="grid sm:grid-cols-2 gap-4">
                {[['pickup','🏠 Pickup','Pick up directly from Chef Yogesh',false],['delivery','🚚 Delivery','We deliver to your location (+$5)',true]].map(([val,label,desc,isDel]) => (
                  <button key={val} onClick={() => setIsDelivery(isDel)}
                    className={`p-5 rounded-2xl border-2 text-left transition-all ${isDelivery === isDel ? 'border-orange-500 bg-orange-50' : 'border-gray-200 hover:border-orange-200'}`}>
                    <p className="font-bold text-gray-900 mb-1">{label}</p>
                    <p className="text-sm text-gray-500">{desc}</p>
                  </button>
                ))}
              </div>
              {isDelivery ? (
                <Field label="Delivery Address *">
                  <textarea value={form.address} onChange={e => set('address', e.target.value)}
                    placeholder="Enter your full delivery address..." required
                    className="input min-h-[80px] resize-none" />
                </Field>
              ) : (
                <Field label="Pickup Notes (optional)">
                  <textarea value={form.pickup_notes} onChange={e => set('pickup_notes', e.target.value)}
                    placeholder="Any notes about pickup..."
                    className="input min-h-[70px] resize-none" />
                </Field>
              )}
            </Section>

            {/* Date & Time */}
            <Section title="Date & Time" icon={<Calendar className="w-5 h-5 text-orange-500" />}>
              <div className="bg-orange-50 rounded-xl p-4 mb-4 text-sm text-gray-700">
                📅 Chef Yogesh will confirm your booking via email after you place the order.
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Preferred Date *">
                  <input type="date" value={form.date} min={today} onChange={e => set('date', e.target.value)}
                    className="input" required />
                </Field>
                <Field label="Preferred Time *">
                  <select value={form.time} onChange={e => set('time', e.target.value)} className="input">
                    <option value="">Select a time...</option>
                    {TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </Field>
              </div>
            </Section>

            {/* Payment */}
            <Section title="Payment Method" icon={<CreditCard className="w-5 h-5 text-orange-500" />}>
              <div className="grid sm:grid-cols-2 gap-3">
                {PAYMENT_METHODS.map(({ value, label, emoji }) => (
                  <label key={value}
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${form.payment === value ? 'border-orange-500 bg-orange-50' : 'border-gray-100 hover:border-gray-200'}`}>
                    <input type="radio" name="payment" value={value} checked={form.payment === value}
                      onChange={() => set('payment', value)} className="text-orange-500" />
                    <span className="text-xl">{emoji}</span>
                    <span className="font-semibold text-gray-900 text-sm">{label}</span>
                  </label>
                ))}
              </div>
            </Section>

            {/* Notes */}
            <Section title="Special Instructions" icon={<FileText className="w-5 h-5 text-orange-500" />}>
              <textarea value={form.notes} onChange={e => set('notes', e.target.value)}
                placeholder="Allergies, dietary preferences, special requests for Chef Yogesh..."
                className="input min-h-[100px] resize-none" />
            </Section>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-44 bg-white shadow-xl rounded-2xl p-6 border border-gray-100">
              <h2 className="text-lg font-black text-gray-900 mb-4 flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-orange-500" /> Order Summary
              </h2>

              {/* Chef badge */}
              <div className="flex items-center gap-3 p-4 bg-orange-50 rounded-xl mb-4">
                <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <ChefHat className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-sm">Chef Yogesh Dua</p>
                  <p className="text-xs text-gray-500">Will prepare your order fresh</p>
                </div>
              </div>

              {/* Items */}
              <div className="space-y-3 max-h-[220px] overflow-y-auto mb-4">
                {cart.map((item, i) => (
                  <div key={i} className="flex gap-3 p-3 bg-gray-50 rounded-xl">
                    <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-200 flex-shrink-0">
                      {item.image_url ? <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-xl">🍽️</div>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 text-xs truncate">{item.name}</p>
                      {item.size && <p className="text-xs text-gray-400 capitalize">{item.size} tray</p>}
                      <p className="text-xs text-gray-500">×{item.quantity} @ ${item.price.toFixed(2)}</p>
                    </div>
                    <p className="font-bold text-gray-900 text-sm">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>

              {/* Tip */}
              <div className="mb-4">
                <p className="text-xs font-bold text-gray-700 mb-2 uppercase tracking-wide">Add a Tip</p>
                <div className="flex gap-2 flex-wrap">
                  {[10, 15, 18, 20, 'custom'].map(p => (
                    <button key={p} onClick={() => { setTipPercent(p); if (p !== 'custom') setCustomTip('') }}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-all ${tipPercent === p ? 'bg-orange-500 text-white border-orange-500' : 'border-gray-200 text-gray-600 hover:border-orange-300'}`}>
                      {p === 'custom' ? 'Custom' : `${p}%`}
                    </button>
                  ))}
                </div>
                {tipPercent === 'custom' && (
                  <div className="relative mt-2">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-bold">$</span>
                    <input type="number" min="0" step="0.50" value={customTip} onChange={e => setCustomTip(e.target.value)}
                      placeholder="0.00" className="input pl-7 text-sm" />
                  </div>
                )}
              </div>

              {/* Totals */}
              <div className="border-t pt-4 space-y-2 text-sm mb-5">
                <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
                {isDelivery && <div className="flex justify-between text-gray-600"><span>Delivery Fee</span><span>+${deliveryFee.toFixed(2)}</span></div>}
                {tipAmt > 0 && <div className="flex justify-between text-gray-600"><span>Tip ({tipPercent === 'custom' ? 'custom' : `${tipPercent}%`})</span><span>+${tipAmt.toFixed(2)}</span></div>}
                <div className="flex justify-between text-xl font-black text-gray-900 pt-2 border-t">
                  <span>Total</span>
                  <span className="text-orange-600">${total.toFixed(2)}</span>
                </div>
              </div>

              <button onClick={handleSubmit} disabled={submitting}
                className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white rounded-full py-4 font-black text-lg transition-colors flex items-center justify-center gap-2">
                {submitting ? <><Loader2 className="w-5 h-5 animate-spin" /> Placing Order...</> : '🍽️ Place Order'}
              </button>
              <p className="text-xs text-center text-gray-400 mt-3">Chef Yogesh will confirm via email</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Section({ title, icon, children }) {
  return (
    <div className="bg-white shadow-lg rounded-2xl p-6">
      <h2 className="text-lg font-bold text-gray-900 mb-5 flex items-center gap-2">{icon}{title}</h2>
      <div className="space-y-4">{children}</div>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-1.5">{label}</label>
      {children}
    </div>
  )
}
