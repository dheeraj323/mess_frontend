'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { AdminShell } from '@/components/shells/AdminShell';
import { Card } from '@/components/ui/Card';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Search } from '@/components/ui/Search';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { UserPlus, Eye, Users, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';

interface Student {
  id: string;
  userId: number;
  rollNumber: string;
  name: string;
  email: string;
  phone: string;
  hostel: string;
  roomNumber: string;
  mealPlan: string;
  avatarUrl: string;
  status: string;
  joinedDate: string;
}

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [hostelFilter, setHostelFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const getApiUrl = () =>
    (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/$/, '');

  const fetchStudents = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${getApiUrl()}/admin/students`);
      if (response.ok) {
        const data = await response.json();
        const list = Array.isArray(data?.data) ? data.data : [];
        setStudents(list);
      } else {
        setStudents([]);
      }
    } catch (err) {
      console.warn('[AdminStudentsPage] Error loading students:', err);
      setStudents([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      (s.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (s.rollNumber || '').toLowerCase().includes(search.toLowerCase()) ||
      (s.email || '').toLowerCase().includes(search.toLowerCase());
    const matchesHostel = hostelFilter === 'ALL' || s.hostel === hostelFilter;
    const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;
    return matchesSearch && matchesHostel && matchesStatus;
  });

  // Derive unique hostels from loaded students for filter options
  const hostelOptions = [
    { value: 'ALL', label: 'All Hostels' },
    ...Array.from(new Set(students.map((s) => s.hostel).filter((h) => Boolean(h) && h !== 'N/A'))).map((h) => ({
      value: h,
      label: h,
    })),
  ];

  return (
    <AdminShell
      title="Student Directory & Accounts"
      subtitle="Manage enrolled campus students and meal pass privileges"
    >
      <Card className="space-y-4">
        {/* Controls Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="w-full sm:w-72">
            <Search
              value={search}
              onChange={setSearch}
              placeholder="Search by name, roll no, email..."
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
            <div className="w-40">
              <Select
                value={hostelFilter}
                onChange={(e) => setHostelFilter(e.target.value)}
                options={hostelOptions}
              />
            </div>
            <div className="w-32">
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={[
                  { value: 'ALL', label: 'All Status' },
                  { value: 'Active', label: 'Active' },
                  { value: 'Suspended', label: 'Suspended' },
                  { value: 'Inactive', label: 'Inactive' },
                ]}
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
              onClick={fetchStudents}
              disabled={isLoading}
            >
              Refresh
            </Button>
          </div>
        </div>

        {/* Directory Table / Loading / Empty State */}
        {isLoading ? (
          <div className="p-8 text-center text-xs text-slate-500">Loading students...</div>
        ) : filteredStudents.length > 0 ? (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Roll Number</TableHead>
                  <TableHead>Hostel & Room</TableHead>
                  <TableHead>Meal Plan</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar src={s.avatarUrl} name={s.name} size="sm" />
                        <div>
                          <div className="font-semibold text-gray-900">{s.name}</div>
                          <div className="text-xs text-gray-500">{s.email}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs font-semibold text-blue-700">
                      {s.rollNumber}
                    </TableCell>
                    <TableCell className="text-xs text-gray-700 font-medium">
                      {s.hostel !== 'N/A' ? (
                        <span>
                          {s.hostel}
                          {s.roomNumber && s.roomNumber !== 'N/A' && (
                            <span className="text-gray-500 font-normal"> • Room {s.roomNumber}</span>
                          )}
                        </span>
                      ) : s.roomNumber && s.roomNumber !== 'N/A' ? (
                        <span>Room {s.roomNumber}</span>
                      ) : (
                        <span className="text-gray-400 italic">Not Assigned</span>
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-gray-600">{s.mealPlan}</TableCell>
                    <TableCell>
                      {s.status === 'Active' ? (
                        <Badge variant="secondary">Active</Badge>
                      ) : (
                        <Badge variant="error">{s.status}</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/dashboard/admin/students/${s.userId}`}>
                        <Button variant="ghost" size="sm" leftIcon={<Eye className="w-3.5 h-3.5" />}>
                          Profile
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Pagination Controls */}
            <div className="flex items-center justify-between pt-3 border-t border-gray-200 text-xs text-gray-500">
              <span>Showing 1 to {filteredStudents.length} of {filteredStudents.length} students</span>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" disabled leftIcon={<ChevronLeft className="w-3.5 h-3.5" />}>
                  Previous
                </Button>
                <span className="font-semibold text-gray-900">Page 1 of 1</span>
                <Button variant="outline" size="sm" disabled rightIcon={<ChevronRight className="w-3.5 h-3.5" />}>
                  Next
                </Button>
              </div>
            </div>
          </>
        ) : (
          <EmptyState
            icon={<Users className="w-10 h-10" />}
            title="No Students Found"
            description={
              search
                ? `No student record matched your query "${search}".`
                : 'No student records are available yet.'
            }
            action={
              <Button
                variant="outline"
                size="sm"
                leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
                onClick={() => {
                  setSearch('');
                  setHostelFilter('ALL');
                  setStatusFilter('ALL');
                }}
              >
                Clear Search & Filters
              </Button>
            }
          />
        )}
      </Card>
    </AdminShell>
  );
}
