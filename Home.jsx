import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { Star, ChefHat, Clock, Phone, Mail, MessageCircle, UtensilsCrossed, ChevronDown, ChevronUp } from 'lucide-react'

const FAQS = [
  { q: 'How far in advance should I place a catering order?', a: 'We recommend booking at least 48–72 hours in advance. For large events (50+ guests), please give us 5–7 days notice.' },
  { q: 'What is the difference between medium and large trays?', a: 'Medium trays serve approximately 15–20 people, while large trays serve 25–30 people.' },
  { q: 'Do you offer delivery?', a: 'Yes! We deliver from Westminster, MD. Delivery fee is calculated based on distance from our kitchen.' },
  { q: 'Can I customize the menu for my event?', a: 'Absolutely. Chef Yogesh loves creating custom menus. Call or WhatsApp us directly to discuss your event needs.' },
  { q: 'What payment methods do you accept?', a: 'We accept Credit/Debit cards, E-Transfer, and Cash on Pickup.' },
]

export default function Home() {
  const navigate = useNavigate()
  const [openFaq, setOpenFaq] = useState(null)

  const { data: reviews = [] } = useQuery({
    queryKey: ['reviews-home'],
    queryFn: async () => {
      const { data } = await supabase.from('reviews').select('*').eq('is_approved', true).order('created_at', { ascending: false }).limit(6)
      return data || []
    },
  })

  return (
    <div className="min-h-screen bg-white">
      {/* ── Hero ── */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-gradient-to-br from-white via-orange-50/30 to-white">
        <div className="absolute top-20 right-10 w-72 h-72 bg-orange-100/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-orange-50/50 rounded-full blur-3xl pointer-events-none" />
        <div className="container mx-auto px-6 lg:px-12 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <img src="https://media.base44.com/images/public/69719c61af8a613f6bb1f0a0/529842839_unnamed.png"
                alt="Trendy Chef" className="w-32 h-32 object-contain mb-4"
                onError={e => e.target.style.display = 'none'} />
              <span className="inline-flex items-center gap-2 px-4 py-2 bg-orange-100 text-orange-600 rounded-full text-sm font-semibold mb-6">
                <Star className="w-4 h-4 fill-orange-500 text-orange-500" /> Fresh & Delicious
              </span>
              <h1 className="text-5xl lg:text-7xl font-black text-gray-900 leading-tight mb-6">
                Food Made<span className="block text-orange-500">Fresh For You</span>
              </h1>
              <p className="text-lg text-gray-600 mb-8 max-w-md leading-relaxed">
                Welcome to Trendy Chef! Chef Yogesh Dua prepares fresh, gourmet meals just for you. Order online, pick your time, and enjoy delicious homemade food.
              </p>
              <div className="flex flex-wrap gap-4 mb-12">
                <button onClick={() => navigate('/menu')}
                  className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 text-lg rounded-full shadow-lg shadow-orange-200 transition-all hover:shadow-xl font-semibold">
                  View Our Menu
                </button>
                <button onClick={() => navigate('/catering')}
                  className="border-2 border-orange-400 text-orange-600 px-8 py-4 text-lg rounded-full hover:bg-orange-50 font-semibold flex items-center gap-2 transition-colors">
                  <UtensilsCrossed className="w-5 h-5" /> Catering
                </button>
              </div>
              <div className="flex gap-8">
                {[['500+','Happy Customers'],['50+','Menu Items'],['5★','Avg Rating']].map(([n,l]) => (
                  <div key={l}><p className="text-3xl font-black text-gray-900">{n}</p><p className="text-sm text-gray-500">{l}</p></div>
                ))}
              </div>
            </div>
            <div className="relative hidden lg:block">
              <div className="absolute inset-0 bg-gradient-to-br from-orange-400 to-orange-500 rounded-[3rem] rotate-6 opacity-20" />
              <img src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&h=700&fit=crop"
                alt="Delicious food" className="relative rounded-[3rem] shadow-2xl w-full object-cover h-[550px]" />
              <div className="absolute -left-8 top-20 bg-white p-4 rounded-2xl shadow-xl">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                    <ChefHat className="w-6 h-6 text-orange-500" />
                  </div>
                  <div><p className="font-semibold text-gray-900">Chef Prepared</p><p className="text-sm text-gray-500">Daily fresh</p></div>
                </div>
              </div>
              <div className="absolute -right-4 bottom-32 bg-white p-4 rounded-2xl shadow-xl">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <Clock className="w-6 h-6 text-green-500" />
                  </div>
                  <div><p className="font-semibold text-gray-900">Pick Your Time</p><p className="text-sm text-gray-500">We cook fresh</p></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Reviews ── */}
      <section className="py-24 px-6 bg-gray-50">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-14">
            <span className="text-orange-500 text-sm font-semibold uppercase tracking-widest">What Customers Say</span>
            <h2 className="text-4xl font-black text-gray-900 mt-2 mb-3">Loved by Hundreds</h2>
            <div className="flex items-center justify-center gap-1 mt-2">
              {[...Array(5)].map((_,i) => <Star key={i} className="w-5 h-5 fill-orange-400 text-orange-400" />)}
              <span className="ml-2 text-gray-600 font-medium">5.0 average rating</span>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.map((r, i) => (
              <div key={r.id || i} className="bg-white rounded-3xl p-7 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-gray-100">
                <div className="flex gap-1 mb-4">
                  {[...Array(r.rating)].map((_,j) => <Star key={j} className="w-4 h-4 fill-orange-400 text-orange-400" />)}
                </div>
                <p className="text-gray-700 leading-relaxed mb-5 italic">"{r.comment}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center font-bold text-orange-600">
                    {r.customer_name[0]}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-sm">{r.customer_name}</p>
                    {r.dish && <p className="text-xs text-orange-500">{r.dish}</p>}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link to="/reviews" className="border-2 border-orange-300 text-orange-600 hover:bg-orange-50 rounded-full px-8 py-3 font-semibold transition-colors inline-block">
              See All Reviews & Leave a Review
            </Link>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="py-24 px-6 bg-white">
        <div className="container mx-auto max-w-3xl">
          <div className="text-center mb-14">
            <span className="text-orange-500 text-sm font-semibold uppercase tracking-widest">FAQ</span>
            <h2 className="text-4xl font-black text-gray-900 mt-2">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-3">
            {FAQS.map((faq, i) => (
              <div key={i} className="border border-gray-200 rounded-2xl overflow-hidden">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-6 text-left hover:bg-orange-50/50 transition-colors">
                  <span className="font-bold text-gray-900 pr-4">{faq.q}</span>
                  {openFaq === i ? <ChevronUp className="w-5 h-5 text-orange-500 flex-shrink-0" /> : <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />}
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-6 text-gray-600 leading-relaxed border-t border-gray-100 pt-4">{faq.a}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Contact ── */}
      <section className="py-24 px-6 bg-gradient-to-br from-orange-500 to-orange-600 text-white">
        <div className="container mx-auto max-w-4xl text-center">
          <ChefHat className="w-16 h-16 mx-auto mb-6 text-orange-200" />
          <h2 className="text-4xl font-black mb-4">Let's Talk Food</h2>
          <p className="text-orange-100 text-lg mb-12 max-w-xl mx-auto">Ready to book? Have questions? Reach out and Chef Yogesh will personally get back to you.</p>
          <div className="grid sm:grid-cols-3 gap-5 mb-10">
            {[
              { href: 'tel:+14432934040', Icon: Phone, label: 'Call Us', sub: '(443) 293-4040' },
              { href: 'https://wa.me/14432934040', Icon: MessageCircle, label: 'WhatsApp', sub: 'Message directly' },
              { href: 'mailto:yogidua1011@gmail.com', Icon: Mail, label: 'Email', sub: 'yogidua1011@gmail.com' },
            ].map(({ href, Icon, label, sub }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                className="flex flex-col items-center gap-3 p-7 bg-white/10 backdrop-blur-sm rounded-3xl border border-white/20 hover:bg-white/20 transition-all">
                <Icon className="w-8 h-8 text-orange-200" />
                <div><p className="font-bold text-lg">{label}</p><p className="text-orange-200 text-sm">{sub}</p></div>
              </a>
            ))}
          </div>
          <Link to="/catering"
            className="inline-block bg-white text-orange-600 hover:bg-orange-50 rounded-full px-12 py-4 text-lg font-black shadow-2xl hover:-translate-y-1 transition-all">
            Place a Catering Order →
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-gray-900 text-gray-400 py-12 px-6">
        <div className="container mx-auto max-w-6xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <p className="text-2xl font-black text-white">Trendy <span className="text-orange-400">Chef</span></p>
            <p className="text-sm mt-1">Westminster, MD · Fresh. Bold. Unforgettable.</p>
          </div>
          <div className="flex flex-wrap gap-6 text-sm">
            {[['Home','/'],['Menu','/menu'],['Catering','/catering'],['About','/about'],['Reviews','/reviews']].map(([l,to]) => (
              <Link key={to} to={to} className="hover:text-orange-400 transition-colors">{l}</Link>
            ))}
          </div>
          <p className="text-sm">© {new Date().getFullYear()} Trendy Chef</p>
        </div>
      </footer>
    </div>
  )
}
