import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { Loader2, ShoppingBag, ChefHat, Plus, Minus, Star, ArrowRight } from 'lucide-react'

const CATEGORIES = [
  { value: 'all', label: 'All Items' },
  { value: 'indo_chinese', label: 'Indo Chinese' },
  { value: 'main_course_non_veg', label: 'Non-Veg Mains' },
  { value: 'main_course_veg', label: 'Veg Mains' },
  { value: 'rice', label: 'Rice' },
  { value: 'salad', label: 'Salad' },
  { value: 'italian', label: 'Italian' },
  { value: 'appetizers_veg', label: 'Veg Appetizers' },
  { value: 'appetizers_non_veg', label: 'Non-Veg Appetizers' },
]

export default function Menu({ cart, addToCart, removeFromCart }) {
  const navigate = useNavigate()
  const [activeCategory, setActiveCategory] = useState('all')

  const { data: menuItems = [], isLoading } = useQuery({
    queryKey: ['menu-items'],
    queryFn: async () => {
      const { data, error } = await supabase.from('menu_items').select('*').eq('is_available', true).order('sort_order')
      if (error) throw error
      return data
    },
  })

  const filtered = activeCategory === 'all' ? menuItems : menuItems.filter(i => i.category === activeCategory)
  const cartTotal = cart.reduce((s, i) => s + i.price * i.quantity, 0)
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0)

  const getQty = (id, size) => {
    const key = size ? `${id}-${size}` : id
    return cart.find(ci => (ci.size ? `${ci.id}-${ci.size}` : ci.id) === key)?.quantity || 0
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-orange-50/20">
      {/* Hero */}
      <div className="relative bg-gradient-to-r from-orange-500 to-orange-400 py-16 px-6 overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1200&fit=crop)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <div className="container mx-auto max-w-6xl text-center text-white relative z-10">
          <div className="flex items-center justify-center gap-3 mb-4">
            <ChefHat className="w-8 h-8 text-orange-100" />
            <span className="text-orange-100 text-sm font-semibold uppercase tracking-widest">Trendy Chef</span>
          </div>
          <h1 className="text-5xl lg:text-6xl font-black mb-4">Our Menu</h1>
          <p className="text-orange-100 text-lg max-w-xl mx-auto">
            Freshly prepared dishes by Chef Yogesh Dua — made with love, bold spices, and the finest ingredients.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-7xl">
        {/* Category tabs */}
        <div className="flex justify-center mb-12 overflow-x-auto pb-2">
          <div className="flex gap-2 bg-white shadow-lg rounded-full p-2 min-w-max">
            {CATEGORIES.map(({ value, label }) => (
              <button key={value} onClick={() => setActiveCategory(value)}
                className={`rounded-full px-5 py-2.5 text-sm font-semibold whitespace-nowrap transition-all ${activeCategory === value ? 'bg-orange-500 text-white shadow-md' : 'text-gray-600 hover:text-orange-500'}`}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="flex justify-center items-center py-24">
            <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24">
            <ShoppingBag className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No items in this category yet.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map(item => (
              <MenuCard key={item.id} item={item} getQty={getQty} addToCart={addToCart} removeFromCart={removeFromCart} />
            ))}
          </div>
        )}
      </div>

      {/* Sticky cart bar */}
      {cartCount > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
          <button onClick={() => navigate('/checkout')}
            className="flex items-center gap-4 bg-gray-900 text-white px-8 py-4 rounded-full shadow-2xl hover:bg-gray-800 transition-colors font-semibold">
            <ShoppingBag className="w-5 h-5" />
            <span>{cartCount} item{cartCount !== 1 ? 's' : ''}</span>
            <span className="bg-orange-500 px-3 py-1 rounded-full text-sm font-bold">${cartTotal.toFixed(2)}</span>
            <span className="flex items-center gap-1">Checkout <ArrowRight className="w-4 h-4" /></span>
          </button>
        </div>
      )}
    </div>
  )
}

function MenuCard({ item, getQty, addToCart, removeFromCart }) {
  const [size, setSize] = useState('medium')
  const hasSizes = item.price_medium && item.price_large
  const qty = getQty(item.id, hasSizes ? size : null)

  const displayPrice = item.price_per_piece
    ? `$${item.price_per_piece.toFixed(2)}/pc`
    : hasSizes
    ? size === 'medium' ? `$${item.price_medium.toFixed(2)}` : `$${item.price_large.toFixed(2)}`
    : null

  return (
    <div className={`flex flex-col gap-2 p-3 rounded-2xl border-2 transition-all bg-white ${qty > 0 ? 'border-orange-400 shadow-lg shadow-orange-100' : 'border-gray-100 hover:border-orange-200 hover:shadow-md'}`}>
      <div className="relative w-full h-40 rounded-xl overflow-hidden bg-gray-100">
        {item.image_url
          ? <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
          : <div className="w-full h-full flex items-center justify-center text-5xl">🍽️</div>}
      </div>
      <div className="px-1">
        <p className="font-bold text-gray-900 text-sm leading-tight">{item.name}</p>
        {displayPrice && <p className="text-orange-600 font-bold text-sm mt-0.5">{displayPrice}</p>}
        {item.description && <p className="text-gray-500 text-xs mt-1 line-clamp-2">{item.description}</p>}
      </div>

      {hasSizes && (
        <div className="flex gap-1.5 px-1">
          {['medium','large'].map(s => (
            <button key={s} onClick={() => setSize(s)}
              className={`flex-1 py-1.5 rounded-lg border text-xs font-semibold transition-all ${size === s ? 'bg-orange-500 text-white border-orange-500' : 'bg-white text-gray-600 border-gray-200 hover:border-orange-300'}`}>
              {s === 'medium' ? (item.medium_label || 'Medium') : (item.large_label || 'Large')}
              <span className="block font-bold">${s === 'medium' ? item.price_medium?.toFixed(2) : item.price_large?.toFixed(2)}</span>
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center justify-end gap-2 px-1 pb-1">
        {qty > 0 ? (
          <div className="flex items-center gap-2 bg-orange-50 rounded-full px-2 py-1">
            <button onClick={() => removeFromCart(item, hasSizes ? size : null)}
              className="w-7 h-7 bg-white border border-orange-200 text-orange-600 rounded-full flex items-center justify-center hover:bg-orange-100 transition-colors">
              <Minus className="w-3 h-3" />
            </button>
            <span className="w-6 text-center font-black text-gray-900 text-sm">{qty}</span>
            <button onClick={() => addToCart(item, hasSizes ? size : null)}
              className="w-7 h-7 bg-orange-500 hover:bg-orange-600 text-white rounded-full flex items-center justify-center transition-colors">
              <Plus className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <button onClick={() => addToCart(item, hasSizes ? size : null)}
            className="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-full text-xs font-bold transition-colors">
            Add to Cart
          </button>
        )}
      </div>
    </div>
  )
}
