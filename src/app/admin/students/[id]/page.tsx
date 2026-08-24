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
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { mockStudents, mockBookings, mockPayments, mockTokenAttempts } from '@/data/mockData';
import { ArrowLeft, CreditCard, Mail, Phone, Building, QrCode, ShieldAlert, CheckCircle2 } from 'lucide-react';

export default function AdminStudentDetailPage() {
  const params = useParams();
  const studentId = (params?.id as string) || 'std_101';
  const [student, setStudent] = useState(
    mockStudents.find((s) => s.id === studentId) || mockStudents[0]
  );
  const [activeTab, setActiveTab] = useState('info');
  const [modalOpen, setModalOpen] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('500');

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
        <Link href="/admin/students">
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
              <h2 className="text-xl font-extrabold text-[#0b1c30]">{student.name}</h2>
              <p className="text-xs font-mono font-bold text-[#3525cd]">{student.rollNumber}</p>
              <div className="flex items-center justify-center gap-2 mt-2">
                <Badge variant={student.status === 'Active' ? 'secondary' : 'error'}>
                  {student.status}
                </Badge>
                <Badge variant="primary">{student.hostel}</Badge>
              </div>
            </div>

            <div className="p-4 bg-[#f8f9ff] border border-[#e2e8f0] rounded-xl text-xs space-y-2 text-left">
              <div className="flex items-center justify-between text-[#464555]">
                <span>Room Number:</span>
                <span className="font-bold text-[#0b1c30]">{student.roomNumber}</span>
              </div>
              <div className="flex items-center justify-between text-[#464555]">
                <span>Meal Subscription:</span>
                <span className="font-bold text-[#0b1c30]">{student.mealPlan}</span>
              </div>
            </div>

            <div className="p-4 bg-[#4f46e5] text-white rounded-xl space-y-2">
              <span className="text-xs font-semibold text-[#dad7ff] block">Current Mess Balance</span>
              <div className="text-2xl font-extrabold">₹{student.balance}</div>
              <Button
                fullWidth
                variant="secondary"
                size="sm"
                leftIcon={<CreditCard className="w-3.5 h-3.5" />}
                onClick={() => setModalOpen(true)}
              >
                Adjust Credit Balance
              </Button>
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
                  <div className="grid grid-cols-2 gap-3 p-3 bg-[#f8f9ff] border border-[#e2e8f0] rounded-xl">
                    <div>
                      <span className="text-[#777587] block text-[10px] uppercase font-bold">Email Address</span>
                      <span className="font-bold text-[#0b1c30]">{student.email}</span>
                    </div>
                    <div>
                      <span className="text-[#777587] block text-[10px] uppercase font-bold">Phone Number</span>
                      <span className="font-bold text-[#0b1c30]">{student.phone}</span>
                    </div>
                    <div>
                      <span className="text-[#777587] block text-[10px] uppercase font-bold">Hostel Block</span>
                      <span className="font-bold text-[#0b1c30]">{student.hostel}</span>
                    </div>
                    <div>
                      <span className="text-[#777587] block text-[10px] uppercase font-bold">Room</span>
                      <span className="font-bold text-[#0b1c30]">{student.roomNumber}</span>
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
                          <TableCell className="font-mono text-xs font-bold text-[#3525cd]">{b.bookingRef}</TableCell>
                          <TableCell><Badge variant="primary" size="sm">{b.mealType}</Badge></TableCell>
                          <TableCell className="text-xs text-[#464555]">{b.date}</TableCell>
                          <TableCell className="font-bold text-[#0b1c30]">₹{b.amountPaid}</TableCell>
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
                <CardHeader title="Payment & Wallet History" subtitle="Wallet top-ups and meal deductions" />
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
                          <TableCell className="font-mono text-xs text-[#0b1c30]">{p.transactionId}</TableCell>
                          <TableCell className="text-xs font-bold text-[#0b1c30]">{p.purpose}</TableCell>
                          <TableCell className="text-xs text-[#464555]">{p.timestamp}</TableCell>
                          <TableCell className="font-bold text-[#006c49]">₹{p.amount}</TableCell>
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
                          <TableCell className="font-mono text-xs font-bold text-[#3525cd]">{t.tokenCode}</TableCell>
                          <TableCell><Badge variant="primary" size="sm">{t.mealType}</Badge></TableCell>
                          <TableCell className="text-xs text-[#464555]">{t.scannedAt}</TableCell>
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

        {/* Credit Adjustment Modal */}
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title="Adjust Mess Balance"
          subtitle={`Adding credits for ${student.name}`}
          footer={
            <>
              <Button variant="outline" size="sm" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setStudent({ ...student, balance: student.balance + parseInt(topUpAmount || '0') });
                  setModalOpen(false);
                }}
              >
                Confirm Credit Adjustment
              </Button>
            </>
          }
        >
          <div className="space-y-3">
            <Input
              label="Credit Amount (INR)"
              type="number"
              value={topUpAmount}
              onChange={(e) => setTopUpAmount(e.target.value)}
            />
          </div>
        </Modal>
      </div>
    </AdminShell>
  );
}
