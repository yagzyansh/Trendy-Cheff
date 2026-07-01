import React, { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import Navbar from './components/layout/Navbar'
import Home from './pages/Home'
import Menu from './pages/Menu'
import Checkout from './pages/Checkout'
import AboutChef from './pages/AboutChef'
import Reviews from './pages/Reviews'
import Catering from './pages/Catering'
import AdminOrders from './pages/AdminOrders'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 1000 * 60, retry: 1 },
  },
})

export default function App() {
  const [cart, setCart] = useState([])

  const addToCart = (item, size) => {
    const price = item.price_per_piece
      ? item.price_per_piece
      : size === 'large' ? item.price_large : item.price_medium
    const key = size ? `${item.id}-${size}` : item.id
    setCart(prev => {
      const ex = prev.find(ci => (ci.size ? `${ci.id}-${ci.size}` : ci.id) === key)
      if (ex) return prev.map(ci => (ci.size ? `${ci.id}-${ci.size}` : ci.id) === key ? { ...ci, quantity: ci.quantity + 1 } : ci)
      return [...prev, { ...item, price, size: size || null, quantity: 1 }]
    })
  }

  const removeFromCart = (item, size) => {
    const key = size ? `${item.id}-${size}` : item.id
    setCart(prev => {
      const ex = prev.find(ci => (ci.size ? `${ci.id}-${ci.size}` : ci.id) === key)
      if (!ex) return prev
      if (ex.quantity <= 1) return prev.filter(ci => (ci.size ? `${ci.id}-${ci.size}` : ci.id) !== key)
      return prev.map(ci => (ci.size ? `${ci.id}-${ci.size}` : ci.id) === key ? { ...ci, quantity: ci.quantity - 1 } : ci)
    })
  }

  const clearCart = () => setCart([])
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0)

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Navbar cartCount={cartCount} />
        <div className="pt-20">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/menu" element={<Menu cart={cart} addToCart={addToCart} removeFromCart={removeFromCart} />} />
            <Route path="/checkout" element={<Checkout cart={cart} clearCart={clearCart} />} />
            <Route path="/about" element={<AboutChef />} />
            <Route path="/reviews" element={<Reviews />} />
            <Route path="/catering" element={<Catering />} />
            <Route path="/admin" element={<AdminOrders />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 4000,
            style: { background: '#1f2937', color: '#fff', borderRadius: '12px' },
            success: { iconTheme: { primary: '#f97316', secondary: '#fff' } },
          }}
        />
      </BrowserRouter>
    </QueryClientProvider>
  )
}
