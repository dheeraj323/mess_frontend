'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, QrCode, Utensils, BarChart3, CheckCircle, Users, Zap } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b border-gray-100 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Utensils className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-900 text-lg tracking-tight">MessPass</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-gray-600 font-medium">
            <Link href="/student/dashboard" className="hover:text-gray-900 transition-colors">For Students</Link>
            <Link href="/staff/scanner" className="hover:text-gray-900 transition-colors">For Staff</Link>
            <Link href="/admin/dashboard" className="hover:text-gray-900 transition-colors">Admin Console</Link>
          </div>
          <Link
            href="/student/login"
            className="bg-blue-600 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Sign In
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-16">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
            <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
            Now live across all campus hostels
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-[1.1] tracking-tight mb-6">
            Mess bookings,<br />
            <span className="text-blue-600">without the queue.</span>
          </h1>
          <p className="text-xl text-gray-500 leading-relaxed mb-10 max-w-xl">
            Book your meals in 30 seconds, get a QR pass instantly, and walk straight into the mess. No tokens, no paperwork.
          </p>
          <div className="flex flex-col sm:flex-row items-start gap-3">
            <Link
              href="/student/login"
              className="flex items-center gap-2 bg-blue-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors text-sm"
            >
              Get started as Student
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/staff/login"
              className="flex items-center gap-2 border border-gray-200 text-gray-700 font-semibold px-6 py-3 rounded-xl hover:bg-gray-50 transition-colors text-sm"
            >
              Staff login
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Row */}
      <section className="border-y border-gray-100 bg-gray-50">
        <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { value: '3,200+', label: 'Students enrolled' },
            { value: '1,240', label: 'Meals booked today' },
            { value: '₹78,500', label: 'Revenue collected' },
            { value: '< 30s', label: 'Avg. booking time' },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">{stat.value}</div>
              <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Portal Access Cards */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 tracking-tight mb-3">Choose your portal</h2>
          <p className="text-gray-500">Three distinct roles, one unified platform.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {/* Student Card */}
          <div className="group relative bg-white rounded-2xl border border-gray-200 p-6 hover:border-blue-300 hover:shadow-md transition-all duration-200">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center mb-4">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="font-bold text-gray-900 text-lg mb-2">Student Portal</h3>
            <p className="text-sm text-gray-500 leading-relaxed mb-6">
              Book meals for the day, get instant digital passes, and present your QR code at the entry gate.
            </p>
            <ul className="space-y-2 mb-6">
              {['Book breakfast, lunch & dinner', 'Instant QR pass generation', 'Booking history & receipts'].map(f => (
                <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                  <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <div className="flex gap-2">
              <Link href="/student/login" className="flex-1 text-center text-sm font-semibold text-blue-600 border border-blue-200 py-2 rounded-lg hover:bg-blue-50 transition-colors">
                Sign in
              </Link>
              <Link href="/student/dashboard" className="flex-1 text-center text-sm font-semibold text-white bg-blue-600 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                Dashboard →
              </Link>
            </div>
          </div>

          {/* Staff Card */}
          <div className="group relative bg-white rounded-2xl border border-gray-200 p-6 hover:border-emerald-300 hover:shadow-md transition-all duration-200">
            <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center mb-4">
              <QrCode className="w-5 h-5 text-emerald-600" />
            </div>
            <h3 className="font-bold text-gray-900 text-lg mb-2">Mess Staff Terminal</h3>
            <p className="text-sm text-gray-500 leading-relaxed mb-6">
              Scan student QR passes at the mess gate. Get instant pass validation with clear Allowed / Denied indicators.
            </p>
            <ul className="space-y-2 mb-6">
              {['Camera-based QR scanning', 'Manual token entry fallback', 'Full scan history log'].map(f => (
                <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                  <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <div className="flex gap-2">
              <Link href="/staff/login" className="flex-1 text-center text-sm font-semibold text-emerald-600 border border-emerald-200 py-2 rounded-lg hover:bg-emerald-50 transition-colors">
                Sign in
              </Link>
              <Link href="/staff/scanner" className="flex-1 text-center text-sm font-semibold text-white bg-emerald-600 py-2 rounded-lg hover:bg-emerald-700 transition-colors">
                Scanner →
              </Link>
            </div>
          </div>

          {/* Admin Card */}
          <div className="group relative bg-white rounded-2xl border border-gray-200 p-6 hover:border-violet-300 hover:shadow-md transition-all duration-200">
            <div className="w-10 h-10 bg-violet-50 rounded-xl flex items-center justify-center mb-4">
              <BarChart3 className="w-5 h-5 text-violet-600" />
            </div>
            <h3 className="font-bold text-gray-900 text-lg mb-2">Admin Console</h3>
            <p className="text-sm text-gray-500 leading-relaxed mb-6">
              Manage students, pricing, staff access, and view detailed analytics on meals, revenue, and consumption.
            </p>
            <ul className="space-y-2 mb-6">
              {['Revenue & consumption analytics', 'Meal pricing configuration', 'Student & staff management'].map(f => (
                <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                  <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <div className="flex gap-2">
              <Link href="/admin/login" className="flex-1 text-center text-sm font-semibold text-violet-600 border border-violet-200 py-2 rounded-lg hover:bg-violet-50 transition-colors">
                Sign in
              </Link>
              <Link href="/admin/dashboard" className="flex-1 text-center text-sm font-semibold text-white bg-violet-600 py-2 rounded-lg hover:bg-violet-700 transition-colors">
                Console →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
              <Utensils className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm text-gray-500">MessPass · Campus Meal Management System</span>
          </div>
          <p className="text-xs text-gray-400">Frontend demo · No real backend connected</p>
        </div>
      </footer>
    </div>
  );
}
