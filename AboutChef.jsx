import React from 'react'
import { ChefHat, Star, Heart, Award, Phone, Mail } from 'lucide-react'

export default function AboutChef() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-orange-50/30 to-white py-12">
      <div className="container mx-auto px-6 max-w-4xl">
        <div className="text-center mb-12">
          <div className="w-24 h-24 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <ChefHat className="w-12 h-12 text-orange-500" />
          </div>
          <h1 className="text-4xl lg:text-5xl font-black text-gray-900 mb-4">Meet Chef Yogesh Dua</h1>
          <p className="text-gray-600 max-w-xl mx-auto text-lg">The heart and soul behind Trendy Chef's Kitchen</p>
        </div>

        <div className="bg-white shadow-xl rounded-3xl overflow-hidden mb-8">
          <div className="grid md:grid-cols-2">
            <div className="relative min-h-[320px] bg-gray-100">
              <img src="https://media.base44.com/images/public/69719c61af8a613f6bb1f0a0/28fb19331_0.png"
                alt="Chef Yogesh Dua" className="w-full h-full object-cover object-center"
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1581299894007-aaa50297cf16?w=600&fit=crop' }} />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6">
                <h2 className="text-2xl font-black text-white">Chef Yogesh Dua</h2>
                <p className="text-orange-200 mt-1">Personal Chef & Founder</p>
              </div>
            </div>
            <div className="p-8 flex flex-col justify-center">
              <h3 className="text-xl font-black text-gray-900 mb-4">A Passion for Fresh Food</h3>
              <p className="text-gray-600 leading-relaxed mb-4">
                Chef Yogesh Dua brings years of culinary expertise and a deep passion for creating memorable dining experiences. Every dish is crafted with care, using fresh ingredients and time-honored techniques.
              </p>
              <p className="text-gray-600 leading-relaxed">
                At Trendy Chef's Kitchen, we believe food should be made fresh, just for you. Simply place your order, choose your preferred time, and Chef Yogesh will personally prepare your meal with the attention and love it deserves.
              </p>
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-6 mb-10">
          {[
            { Icon: Star, title: 'Quality First', desc: 'Only the finest ingredients make it into our kitchen' },
            { Icon: Heart, title: 'Made with Love', desc: 'Every dish prepared with passion and care' },
            { Icon: Award, title: 'Fresh & Personal', desc: 'Cooked to order, just for you' },
          ].map(({ Icon, title, desc }) => (
            <div key={title} className="bg-white shadow-lg rounded-2xl p-6 text-center">
              <div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Icon className="w-7 h-7 text-orange-500" />
              </div>
              <h4 className="font-black text-gray-900 mb-2">{title}</h4>
              <p className="text-gray-500 text-sm">{desc}</p>
            </div>
          ))}
        </div>

        <div className="bg-white shadow-xl rounded-3xl p-8">
          <h3 className="text-2xl font-black text-gray-900 mb-6 text-center">Get in Touch</h3>
          <div className="grid sm:grid-cols-2 gap-6 mb-8">
            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <Phone className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Phone</p>
                <a href="tel:4435471326" className="font-bold text-gray-900 hover:text-orange-500 transition-colors">(443) 547-1326</a>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <Mail className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <a href="mailto:yogidua1011@gmail.com" className="font-bold text-gray-900 hover:text-orange-500 transition-colors">yogidua1011@gmail.com</a>
              </div>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="mailto:yogidua1011@gmail.com"
              className="flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white rounded-full px-8 py-3 font-bold transition-colors">
              <Mail className="w-5 h-5" /> Send Email
            </a>
            <a href="tel:4435471326"
              className="flex items-center justify-center gap-2 border-2 border-orange-200 text-orange-600 hover:bg-orange-50 rounded-full px-8 py-3 font-bold transition-colors">
              <Phone className="w-5 h-5" /> Call Now
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
