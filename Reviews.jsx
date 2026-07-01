import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { Star, Loader2, Send, ChefHat } from 'lucide-react'
import toast from 'react-hot-toast'

function StarPicker({ value, onChange }) {
  const [hover, setHover] = useState(0)
  return (
    <div className="flex gap-1">
      {[1,2,3,4,5].map(n => (
        <button key={n} type="button" onClick={() => onChange?.(n)}
          onMouseEnter={() => onChange && setHover(n)} onMouseLeave={() => onChange && setHover(0)}>
          <Star className={`w-7 h-7 transition-colors ${(hover || value) >= n ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} />
        </button>
      ))}
    </div>
  )
}

export default function Reviews() {
  const qc = useQueryClient()
  const [form, setForm] = useState({ customer_name: '', rating: 5, comment: '', dish: '' })

  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ['reviews-all'],
    queryFn: async () => {
      const { data } = await supabase.from('reviews').select('*').eq('is_approved', true).order('created_at', { ascending: false })
      return data || []
    },
  })

  const submit = useMutation({
    mutationFn: async (data) => {
      const { error } = await supabase.from('reviews').insert(data)
      if (error) throw error
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reviews-all'] })
      qc.invalidateQueries({ queryKey: ['reviews-home'] })
      toast.success('Thanks for your review!')
      setForm({ customer_name: '', rating: 5, comment: '', dish: '' })
    },
    onError: () => toast.error('Could not submit review. Please try again.'),
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.customer_name.trim() || !form.comment.trim()) {
      toast.error('Please fill in your name and review')
      return
    }
    submit.mutate({ customer_name: form.customer_name, rating: form.rating, comment: form.comment, dish: form.dish || null })
  }

  const avg = reviews.length > 0
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : '5.0'

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-orange-50/20">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 py-20 px-6 text-white">
        <div className="container mx-auto max-w-4xl text-center">
          <ChefHat className="w-16 h-16 text-orange-400 mx-auto mb-6" />
          <h1 className="text-5xl font-black mb-3">Customer Reviews</h1>
          <p className="text-gray-300 text-lg mb-6">Real words from real customers who love Trendy Chef</p>
          <div className="flex items-center justify-center gap-3">
            <div className="flex gap-1">{[...Array(5)].map((_,i) => <Star key={i} className="w-6 h-6 fill-yellow-400 text-yellow-400" />)}</div>
            <span className="text-2xl font-black">{avg}</span>
            <span className="text-gray-400">· {reviews.length} reviews</span>
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-6xl px-6 py-16">
        <div className="grid lg:grid-cols-3 gap-10">
          {/* Reviews list */}
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-black text-gray-900 mb-7">All Reviews</h2>
            {isLoading ? (
              <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-orange-500" /></div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-5">
                {reviews.map((r, i) => (
                  <div key={r.id || i} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex gap-0.5">
                        {[...Array(r.rating)].map((_,j) => <Star key={j} className="w-4 h-4 fill-yellow-400 text-yellow-400" />)}
                      </div>
                      {r.dish && <span className="text-xs text-orange-500 font-semibold bg-orange-50 px-3 py-1 rounded-full">{r.dish}</span>}
                    </div>
                    <p className="text-gray-700 leading-relaxed mb-4 italic text-sm">"{r.comment}"</p>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-orange-100 rounded-full flex items-center justify-center font-black text-orange-600 text-sm">
                        {r.customer_name?.[0]?.toUpperCase()}
                      </div>
                      <p className="font-bold text-gray-900 text-sm">{r.customer_name}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Write a review */}
          <div>
            <div className="sticky top-28 bg-white rounded-3xl p-7 shadow-xl border border-gray-100">
              <h3 className="text-xl font-black text-gray-900 mb-6">Write a Review</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-sm font-bold text-gray-700 block mb-1.5">Your Name *</label>
                  <input value={form.customer_name} onChange={e => setForm(p => ({ ...p, customer_name: e.target.value }))}
                    placeholder="Your name" required className="input" />
                </div>
                <div>
                  <label className="text-sm font-bold text-gray-700 block mb-1.5">Rating *</label>
                  <StarPicker value={form.rating} onChange={v => setForm(p => ({ ...p, rating: v }))} />
                </div>
                <div>
                  <label className="text-sm font-bold text-gray-700 block mb-1.5">What did you order? (optional)</label>
                  <input value={form.dish} onChange={e => setForm(p => ({ ...p, dish: e.target.value }))}
                    placeholder="e.g. Butter Chicken, Catering Event" className="input" />
                </div>
                <div>
                  <label className="text-sm font-bold text-gray-700 block mb-1.5">Your Review *</label>
                  <textarea value={form.comment} onChange={e => setForm(p => ({ ...p, comment: e.target.value }))}
                    placeholder="Tell us about your experience..." required
                    className="input min-h-[110px] resize-none" />
                </div>
                <button type="submit" disabled={submit.isPending}
                  className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white rounded-full py-3 font-bold flex items-center justify-center gap-2 transition-colors">
                  {submit.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  Submit Review
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
