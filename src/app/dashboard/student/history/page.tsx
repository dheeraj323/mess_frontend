'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { StudentShell } from '@/components/shells/StudentShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Tabs } from '@/components/ui/Tabs';
import { Search } from '@/components/ui/Search';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { mockBookings } from '@/data/mockData';
import { ArrowRight, CheckCircle2, XCircle, History } from 'lucide-react';

export default function StudentHistoryPage() {
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  const filtered = mockBookings.filter((b) => {
    const matchesSearch =
      b.bookingRef.toLowerCase().includes(search.toLowerCase()) ||
      b.mealType.toLowerCase().includes(search.toLowerCase()) ||
      b.date.includes(search);

    if (activeTab === 'booked') return matchesSearch && b.status === 'Booked';
    if (activeTab === 'consumed') return matchesSearch && b.status === 'Consumed';
    if (activeTab === 'expired') return matchesSearch && b.status === 'Expired';
    return matchesSearch;
  });

  return (
    <StudentShell title="Booking History" showBack>
      <div className="space-y-4">
        {/* Search Input */}
        <Search
          value={search}
          onChange={setSearch}
          placeholder="Search by meal, ref, date..."
        />

        {/* Filter Tabs */}
        <Tabs
          tabs={[
            { id: 'all', label: 'All', count: mockBookings.length },
            { id: 'booked', label: 'Booked', count: mockBookings.filter((b) => b.status === 'Booked').length },
            { id: 'consumed', label: 'Consumed' },
            { id: 'expired', label: 'Expired' },
          ]}
          activeTab={activeTab}
          onChange={setActiveTab}
        />

        {/* Bookings List */}
        {filtered.length > 0 ? (
          <div className="space-y-3">
            {filtered.map((b) => (
              <Card key={b.id} className="hover:border-gray-300 transition-all p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="primary" size="sm">
                        {b.mealType}
                      </Badge>
                      <span className="text-xs text-gray-500 font-medium">{b.date}</span>
                    </div>
                    <h3 className="text-sm font-bold text-gray-900">{b.mealType} Meal Pass</h3>
                    <p className="text-xs text-gray-500">Ref: {b.bookingRef}</p>
                    <div className="flex items-center gap-2 pt-1 text-xs">
                      <span className="font-semibold text-gray-900">Paid: ₹{b.amountPaid}</span>
                      <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded">Paid Online</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    {b.status === 'Booked' ? (
                      <Badge variant="secondary">Active Pass</Badge>
                    ) : b.status === 'Consumed' ? (
                      <Badge variant="neutral" icon={<CheckCircle2 className="w-3 h-3 text-emerald-600" />}>
                        Consumed
                      </Badge>
                    ) : (
                      <Badge variant="error" icon={<XCircle className="w-3 h-3" />}>
                        Expired
                      </Badge>
                    )}

                    <Link href={`/dashboard/student/history/${b.id}`}>
                      <Button size="sm" variant="outline" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                        Details
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<History className="w-10 h-10 text-gray-400" />}
            title="No Bookings Found"
            description={`No booking history matches your query "${search}".`}
            action={
              <Button size="sm" variant="outline" onClick={() => setSearch('')}>
                Clear Search
              </Button>
            }
          />
        )}
      </div>
    </StudentShell>
  );
}
