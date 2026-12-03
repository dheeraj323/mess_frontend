'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { StudentShell } from '@/components/shells/StudentShell';
import { Badge } from '@/components/ui/Badge';
import { Tabs } from '@/components/ui/Tabs';
import { Search } from '@/components/ui/Search';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useUserStore } from '@/store/useUserStore';
import {
  ArrowRight,
  CheckCircle2,
  XCircle,
  History,
  Loader2,
  RefreshCw,
  CalendarPlus,
  QrCode,
} from 'lucide-react';

interface StudentBooking {
  id: string;
  mealBookingId: number;
  bookingRef: string;
  mealId: number;
  userId: number;
  mealType: string;
  date: string;
  activeMealDate: string;
  status: 'Booked' | 'Consumed' | 'Expired';
  tokenStatus: string;
  tokenHash: string | null;
  amountPaid: string | number;
  paymentStatus: string;
  bookedAt?: string;
  createdAt?: string;
}

export default function StudentHistoryPage() {
  const { user, isSynced } = useUserStore();
  const userId = user?.user_id ?? user?.userId ?? user?.id;

  const [bookings, setBookings] = useState<StudentBooking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  const getApiUrl = () =>
    (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/$/, '');

  const fetchHistory = useCallback(
    async (showRefreshing = false) => {
      if (!userId) {
        setIsLoading(false);
        return;
      }

      if (showRefreshing) setIsRefreshing(true);
      else setIsLoading(true);

      try {
        const res = await fetch(`${getApiUrl()}/user/meal-bookings/history?userId=${userId}`);
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data?.bookings) ? data.bookings : [];
          setBookings(list);
        } else {
          setBookings([]);
        }
      } catch (err) {
        console.warn('[StudentHistoryPage] Error loading history:', err);
        setBookings([]);
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [userId]
  );

  useEffect(() => {
    if (!isSynced) return;
    const timer = setTimeout(() => {
      void fetchHistory();
    }, 0);
    return () => clearTimeout(timer);
  }, [isSynced, fetchHistory]);

  const filtered = bookings.filter((b) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      b.bookingRef.toLowerCase().includes(q) ||
      b.mealType.toLowerCase().includes(q) ||
      (b.date || '').includes(q);

    if (activeTab === 'booked') return matchesSearch && b.status === 'Booked';
    if (activeTab === 'consumed') return matchesSearch && b.status === 'Consumed';
    if (activeTab === 'expired') return matchesSearch && b.status === 'Expired';
    return matchesSearch;
  });

  const bookedCount = bookings.filter((b) => b.status === 'Booked').length;
  const consumedCount = bookings.filter((b) => b.status === 'Consumed').length;
  const expiredCount = bookings.filter((b) => b.status === 'Expired').length;

  return (
    <StudentShell
      title="Booking History"
      subtitle="View your meal reservations, receipts, and pass usage status."
      action={
        <Button
          variant="outline"
          size="sm"
          onClick={() => fetchHistory(true)}
          disabled={isLoading || isRefreshing}
          leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />}
        >
          Refresh
        </Button>
      }
    >
      <div className="space-y-4">
        {/* Filter & Search Toolbar */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div className="w-full sm:max-w-xs">
              <Search
                value={search}
                onChange={setSearch}
                placeholder="Search meal, booking ref, date..."
              />
            </div>
            <span className="text-xs text-slate-500 tabular-nums">
              Showing {filtered.length} of {bookings.length} record{bookings.length === 1 ? '' : 's'}
            </span>
          </div>

          <Tabs
            tabs={[
              { id: 'all', label: 'All', count: bookings.length },
              { id: 'booked', label: 'Active', count: bookedCount },
              { id: 'consumed', label: 'Consumed', count: consumedCount },
              { id: 'expired', label: 'Expired', count: expiredCount },
            ]}
            activeTab={activeTab}
            onChange={setActiveTab}
          />
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Loader2 className="w-7 h-7 text-slate-400 animate-spin" />
            <p className="text-xs text-slate-500 font-medium">Loading booking history...</p>
          </div>
        ) : filtered.length > 0 ? (
          <div className="space-y-2.5">
            {filtered.map((b) => (
              <div
                key={b.mealBookingId}
                className="bg-white border border-slate-200 rounded-xl p-4 hover:border-slate-300 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-slate-900 capitalize">
                      {b.mealType} Meal Pass
                    </span>
                    {b.status === 'Booked' ? (
                      <Badge variant="primary" size="sm">Active Pass</Badge>
                    ) : b.status === 'Consumed' ? (
                      <Badge variant="neutral" size="sm" icon={<CheckCircle2 className="w-3 h-3 text-emerald-600" />}>
                        Consumed
                      </Badge>
                    ) : (
                      <Badge variant="error" size="sm" icon={<XCircle className="w-3 h-3" />}>
                        Expired
                      </Badge>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                    <span className="font-mono">{b.bookingRef}</span>
                    <span>·</span>
                    <span>{b.date}</span>
                    <span>·</span>
                    <span className="font-semibold text-slate-800 tabular-nums">₹{b.amountPaid}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {b.status === 'Booked' && (
                    <Link href="/dashboard/student/qr">
                      <Button size="sm" variant="secondary" leftIcon={<QrCode className="w-3.5 h-3.5" />}>
                        QR Pass
                      </Button>
                    </Link>
                  )}
                  <Link href={`/dashboard/student/booking-details?mealBookingId=${b.mealBookingId}`}>
                    <Button size="sm" variant="outline" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                      Details
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <EmptyState
            icon={<History className="w-9 h-9 text-slate-400" />}
            title="No Meal Bookings Yet"
            description="You have not booked any meals yet. Reserve your next meal pass in advance to dine in the hostel mess."
            action={
              <Link href="/dashboard/student/book">
                <Button size="sm" variant="primary" leftIcon={<CalendarPlus className="w-4 h-4" />}>
                  Book a Meal
                </Button>
              </Link>
            }
          />
        ) : (
          <EmptyState
            icon={<History className="w-9 h-9 text-slate-400" />}
            title="No Matching Bookings"
            description={
              search
                ? `No booking history matches "${search}".`
                : `No bookings in the "${activeTab}" category.`
            }
            action={
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setSearch('');
                  setActiveTab('all');
                }}
              >
                Reset Filters
              </Button>
            }
          />
        )}
      </div>
    </StudentShell>
  );
}
