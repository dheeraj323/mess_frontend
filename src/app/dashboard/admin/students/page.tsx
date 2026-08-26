'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AdminShell } from '@/components/shells/AdminShell';
import { Card } from '@/components/ui/Card';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Search } from '@/components/ui/Search';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import { mockStudents } from '@/data/mockData';
import { UserPlus, Eye, Users, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';

export default function AdminStudentsPage() {
  const [search, setSearch] = useState('');
  const [hostelFilter, setHostelFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Add Student Modal State
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentRoll, setNewStudentRoll] = useState('');
  const [newStudentHostel, setNewStudentHostel] = useState('Boys Hostel A');

  const filteredStudents = mockStudents.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.rollNumber.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase());
    const matchesHostel = hostelFilter === 'ALL' || s.hostel === hostelFilter;
    const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;
    return matchesSearch && matchesHostel && matchesStatus;
  });

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName || !newStudentRoll) return;
    mockStudents.push({
      id: `std_${Date.now()}`,
      rollNumber: newStudentRoll,
      name: newStudentName,
      email: `${newStudentName.toLowerCase().replace(' ', '.')}@campus.edu`,
      phone: '+91 98888 77777',
      hostel: newStudentHostel,
      roomNumber: '101',
      mealPlan: 'Standard Monthly Pass',
      qrCode: `MP-${newStudentRoll}-1100`,
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      status: 'Active',
      joinedDate: '25 Aug 2026',
    });
    setAddModalOpen(false);
    setNewStudentName('');
    setNewStudentRoll('');
  };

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
            <div className="w-36">
              <Select
                value={hostelFilter}
                onChange={(e) => setHostelFilter(e.target.value)}
                options={[
                  { value: 'ALL', label: 'All Hostels' },
                  { value: 'Boys Hostel A', label: 'Boys Hostel A' },
                  { value: 'Girls Hostel B', label: 'Girls Hostel B' },
                  { value: 'Boys Hostel C', label: 'Boys Hostel C' },
                ]}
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
                ]}
              />
            </div>
            <Button
              variant="primary"
              size="md"
              leftIcon={<UserPlus className="w-4 h-4" />}
              onClick={() => setAddModalOpen(true)}
            >
              Add Student
            </Button>
          </div>
        </div>

        {/* Directory Table / No Results Empty State */}
        {filteredStudents.length > 0 ? (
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
                    <TableCell className="text-xs text-gray-600">
                      {s.hostel} ({s.roomNumber})
                    </TableCell>
                    <TableCell className="text-xs text-gray-600">{s.mealPlan}</TableCell>
                    <TableCell>
                      {s.status === 'Active' ? (
                        <Badge variant="secondary">Active</Badge>
                      ) : (
                        <Badge variant="error">Suspended</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/dashboard/admin/students/${s.id}`}>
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
            description={`No student record matched your query "${search}".`}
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

      {/* Add Student Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add New Student Record"
        subtitle="Enroll a new student into MessPass digital system"
      >
        <form onSubmit={handleAddStudent} className="space-y-3">
          <Input
            label="Full Name"
            placeholder="e.g. Rohan Verma"
            value={newStudentName}
            onChange={(e) => setNewStudentName(e.target.value)}
            required
          />
          <Input
            label="Roll Number / ID"
            placeholder="e.g. 2024CS1199"
            value={newStudentRoll}
            onChange={(e) => setNewStudentRoll(e.target.value)}
            required
          />
          <Select
            label="Hostel Building"
            value={newStudentHostel}
            onChange={(e) => setNewStudentHostel(e.target.value)}
            options={[
              { value: 'Boys Hostel A', label: 'Boys Hostel A' },
              { value: 'Girls Hostel B', label: 'Girls Hostel B' },
              { value: 'Boys Hostel C', label: 'Boys Hostel C' },
            ]}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Enroll Student
            </Button>
          </div>
        </form>
      </Modal>
    </AdminShell>
  );
}
