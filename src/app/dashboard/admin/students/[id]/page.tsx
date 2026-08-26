'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AdminShell } from '@/components/shells/AdminShell';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Tabs } from '@/components/ui/Tabs';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import { mockStudents, mockBookings, mockPayments, mockTokenAttempts } from '@/data/mockData';
import { ArrowLeft } from 'lucide-react';

export default function AdminStudentDetailPage() {
  const params = useParams();
  const studentId = (params?.id as string) || 'std_101';
  const [student, setStudent] = useState(
    mockStudents.find((s) => s.id === studentId) || mockStudents[0]
  );
  const [activeTab, setActiveTab] = useState('info');

  const toggleAccountStatus = () => {
    setStudent({
      ...student,
      status: student.status === 'Active' ? 'Suspended' : 'Active',
    });
  };

  return (
    <AdminShell
      title={`Student Detail: ${student.name}`}
      subtitle={`Roll Number: ${student.rollNumber} • ${student.hostel}`}
    >
      <div className="space-y-6">
        <Link href="/dashboard/admin/students">
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />}>
            Back to Directory
          </Button>
        </Link>

        {/* Profile Card & Account Status */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="space-y-4 text-center">
            <Avatar
              src={student.avatarUrl}
              name={student.name}
              size="xl"
              status={student.status === 'Active' ? 'active' : 'suspended'}
              className="mx-auto"
            />
            <div>
              <h2 className="text-xl font-bold text-gray-900">{student.name}</h2>
              <p className="text-xs font-mono font-semibold text-blue-700">{student.rollNumber}</p>
              <div className="flex items-center justify-center gap-2 mt-2">
                <Badge variant={student.status === 'Active' ? 'secondary' : 'error'}>
                  {student.status}
                </Badge>
                <Badge variant="primary">{student.hostel}</Badge>
              </div>
            </div>

            <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl text-xs space-y-2 text-left">
              <div className="flex items-center justify-between text-gray-600">
                <span>Room Number:</span>
                <span className="font-semibold text-gray-900">{student.roomNumber}</span>
              </div>
              <div className="flex items-center justify-between text-gray-600">
                <span>Meal Subscription:</span>
                <span className="font-semibold text-gray-900">{student.mealPlan}</span>
              </div>
            </div>

            <Button
              fullWidth
              variant={student.status === 'Active' ? 'danger' : 'secondary'}
              size="sm"
              onClick={toggleAccountStatus}
            >
              {student.status === 'Active' ? 'Suspend Student Account' : 'Activate Account'}
            </Button>
          </Card>

          {/* Right Main Column: Tabbed Views */}
          <div className="lg:col-span-2 space-y-4">
            <Tabs
              tabs={[
                { id: 'info', label: 'Information' },
                { id: 'bookings', label: 'Booking History', count: mockBookings.length },
                { id: 'payments', label: 'Payment History', count: mockPayments.length },
                { id: 'tokens', label: 'Token History', count: mockTokenAttempts.length },
              ]}
              activeTab={activeTab}
              onChange={setActiveTab}
              variant="underline"
            />

            {/* TAB 1: Information */}
            {activeTab === 'info' && (
              <Card className="space-y-3">
                <CardHeader title="Student Profile Information" subtitle="Contact & enrollment details" />
                <CardContent className="space-y-3 text-xs pt-1">
                  <div className="grid grid-cols-2 gap-3 p-3 bg-gray-50 border border-gray-200 rounded-xl">
                    <div>
                      <span className="text-gray-500 block text-[10px] uppercase font-semibold">Email Address</span>
                      <span className="font-semibold text-gray-900">{student.email}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block text-[10px] uppercase font-semibold">Phone Number</span>
                      <span className="font-semibold text-gray-900">{student.phone}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block text-[10px] uppercase font-semibold">Hostel Block</span>
                      <span className="font-semibold text-gray-900">{student.hostel}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block text-[10px] uppercase font-semibold">Room</span>
                      <span className="font-semibold text-gray-900">{student.roomNumber}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* TAB 2: Bookings */}
            {activeTab === 'bookings' && (
              <Card>
                <CardHeader title="Meal Booking History" subtitle="Issued passes for student" />
                <CardContent className="pt-1">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Ref</TableHead>
                        <TableHead>Meal</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mockBookings.map((b) => (
                        <TableRow key={b.id}>
                          <TableCell className="font-mono text-xs font-semibold text-blue-700">{b.bookingRef}</TableCell>
                          <TableCell><Badge variant="primary" size="sm">{b.mealType}</Badge></TableCell>
                          <TableCell className="text-xs text-gray-600">{b.date}</TableCell>
                          <TableCell className="font-semibold text-gray-900">₹{b.amountPaid}</TableCell>
                          <TableCell>
                            <Badge variant={b.status === 'Booked' ? 'secondary' : 'neutral'}>{b.status}</Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}

            {/* TAB 3: Payments */}
            {activeTab === 'payments' && (
              <Card>
                <CardHeader title="Payment History" subtitle="Meal booking and plan payments" />
                <CardContent className="pt-1">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Txn ID</TableHead>
                        <TableHead>Purpose</TableHead>
                        <TableHead>Timestamp</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mockPayments.map((p) => (
                        <TableRow key={p.id}>
                          <TableCell className="font-mono text-xs text-gray-900">{p.transactionId}</TableCell>
                          <TableCell className="text-xs font-semibold text-gray-900">{p.purpose}</TableCell>
                          <TableCell className="text-xs text-gray-600">{p.timestamp}</TableCell>
                          <TableCell className="font-semibold text-emerald-700">₹{p.amount}</TableCell>
                          <TableCell><Badge variant="secondary">{p.status}</Badge></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}

            {/* TAB 4: Tokens */}
            {activeTab === 'tokens' && (
              <Card>
                <CardHeader title="QR Token Scan Attempts" subtitle="Verification logs at mess stations" />
                <CardContent className="pt-1">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Token Code</TableHead>
                        <TableHead>Meal</TableHead>
                        <TableHead>Timestamp</TableHead>
                        <TableHead>Result</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mockTokenAttempts.map((t) => (
                        <TableRow key={t.id}>
                          <TableCell className="font-mono text-xs font-semibold text-blue-700">{t.tokenCode}</TableCell>
                          <TableCell><Badge variant="primary" size="sm">{t.mealType}</Badge></TableCell>
                          <TableCell className="text-xs text-gray-600">{t.scannedAt}</TableCell>
                          <TableCell>
                            <Badge variant={t.status === 'Success' ? 'secondary' : 'error'}>{t.status}</Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
