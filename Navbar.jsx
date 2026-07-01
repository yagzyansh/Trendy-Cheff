import React, { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ShoppingBag, Menu, X, ChevronDown, ChefHat } from 'lucide-react'

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Menu', to: '/menu' },
  { label: 'Catering', to: '/catering' },
  { label: 'About the Chef', to: '/about' },
  { label: 'Reviews', to: '/reviews' },
]

export default function Navbar({ cartCount }) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  useEffect(() => { setMobileOpen(false) }, [location])

  const isActive = (to) => location.pathname === to

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/95 backdrop-blur-md shadow-lg' : 'bg-transparent'}`}>
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between h-20">

          {/* Logo */}
          <Link to="/" className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-gray-900">Trendy</span>
            <span className="text-2xl font-black text-orange-500">Chef</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map(({ label, to }) => (
              <Link key={to} to={to}
                className={`font-medium transition-colors ${isActive(to) ? 'text-orange-500' : 'text-gray-700 hover:text-orange-500'}`}>
                {label}
              </Link>
            ))}
          </div>

          {/* Cart + CTA */}
          <div className="hidden md:flex items-center gap-3">
            {cartCount > 0 && (
              <button onClick={() => navigate('/checkout')}
                className="relative flex items-center gap-2 bg-gray-900 hover:bg-gray-800 text-white px-5 py-2.5 rounded-full font-medium transition-colors">
                <ShoppingBag className="w-4 h-4" />
                Cart
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-orange-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              </button>
            )}
            <Link to="/menu"
              className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-full font-medium transition-colors">
              Order Now
            </Link>
          </div>

          {/* Mobile toggle */}
          <div className="md:hidden flex items-center gap-3">
            {cartCount > 0 && (
              <button onClick={() => navigate('/checkout')} className="relative p-2">
                <ShoppingBag className="w-6 h-6 text-gray-700" />
                <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-orange-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              </button>
            )}
            <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2">
              {mobileOpen ? <X className="w-6 h-6 text-gray-700" /> : <Menu className="w-6 h-6 text-gray-700" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t shadow-lg">
          <div className="container mx-auto px-6 py-6 space-y-1">
            {NAV_LINKS.map(({ label, to }) => (
              <Link key={to} to={to}
                className={`block py-3 px-4 rounded-xl font-medium transition-colors ${isActive(to) ? 'bg-orange-50 text-orange-600' : 'text-gray-700 hover:bg-gray-50'}`}>
                {label}
              </Link>
            ))}
            <Link to="/menu"
              className="block mt-4 bg-orange-500 hover:bg-orange-600 text-white py-3 px-4 rounded-xl font-semibold text-center transition-colors">
              Order Now
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}
