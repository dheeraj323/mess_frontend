'use client';

import React, { useState, useEffect, useCallback } from 'react';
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
import { ArrowLeft, RefreshCw, Edit3, Building2, Home } from 'lucide-react';

interface StudentData {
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

interface BookingRecord {
  id: string;
  bookingRef: string;
  mealType: string;
  date: string;
  status: string;
  amountPaid: string | number;
}

interface PaymentRecord {
  id: string;
  transactionId: string;
  purpose: string;
  timestamp: string;
  amount: string | number;
  paymentMethod: string;
  status: string;
}

interface TokenRecord {
  id: string;
  tokenCode: string;
  mealType: string;
  scannedAt: string;
  status: string;
}

export default function AdminStudentDetailPage() {
  const params = useParams();
  const userId = params?.id as string;

  const [student, setStudent] = useState<StudentData | null>(null);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [tokenAttempts, setTokenAttempts] = useState<TokenRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('info');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editHostel, setEditHostel] = useState('');
  const [editRoom, setEditRoom] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const getApiUrl = () =>
    (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/$/, '');

  const fetchStudentData = useCallback(async () => {
    if (!userId) return;
    setIsLoading(true);
    try {
      const response = await fetch(`${getApiUrl()}/admin/students/${userId}`);
      if (response.ok) {
        const data = await response.json();
        const payload = data?.data;
        setStudent(payload?.student || null);
        setBookings(payload?.bookings || []);
        setPayments(payload?.payments || []);
        setTokenAttempts(payload?.tokenAttempts || []);
      }
    } catch (err) {
      console.warn('[AdminStudentDetail] Error loading student:', err);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchStudentData();
  }, [fetchStudentData]);

  const toggleAccountStatus = async () => {
    if (!student) return;
    const newStatus = student.status === 'Active' ? 'suspended' : 'active';
    try {
      const response = await fetch(`${getApiUrl()}/admin/students/${student.userId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (response.ok) {
        setStudent({
          ...student,
          status: newStatus === 'active' ? 'Active' : 'Suspended',
        });
      }
    } catch (err) {
      console.warn('[AdminStudentDetail] Error updating status:', err);
    }
  };

  const openEditModal = () => {
    if (!student) return;
    setEditHostel(student.hostel === 'N/A' ? '' : student.hostel);
    setEditRoom(student.roomNumber === 'N/A' ? '' : student.roomNumber);
    setIsEditModalOpen(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student) return;
    setIsSavingProfile(true);
    try {
      const response = await fetch(`${getApiUrl()}/admin/students/${student.userId}/profile`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hostel: editHostel,
          room: editRoom,
        }),
      });
      if (response.ok) {
        setStudent({
          ...student,
          hostel: editHostel || 'N/A',
          roomNumber: editRoom || 'N/A',
        });
        setIsEditModalOpen(false);
      }
    } catch (err) {
      console.warn('[AdminStudentDetail] Error updating student profile:', err);
    } finally {
      setIsSavingProfile(false);
    }
  };

  if (isLoading) {
    return (
      <AdminShell title="Student Detail" subtitle="Loading...">
        <div className="flex items-center justify-center py-20">
          <RefreshCw className="h-6 w-6 animate-spin text-blue-600" />
        </div>
      </AdminShell>
    );
  }

  if (!student) {
    return (
      <AdminShell title="Student Not Found" subtitle="">
        <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center text-sm text-red-600">
          Student with ID {userId} could not be loaded.
        </div>
        <Link href="/dashboard/admin/students">
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />} className="mt-4">
            Back to Directory
          </Button>
        </Link>
      </AdminShell>
    );
  }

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
                <span>Email:</span>
                <span className="font-semibold text-gray-900 truncate max-w-[150px]">{student.email}</span>
              </div>
              <div className="flex items-center justify-between text-gray-600">
                <span>Phone:</span>
                <span className="font-semibold text-gray-900">{student.phone}</span>
              </div>
              <div className="flex items-center justify-between text-gray-600">
                <span>Joined:</span>
                <span className="font-semibold text-gray-900">{student.joinedDate}</span>
              </div>
            </div>

            <div className="space-y-2">
              <Button
                fullWidth
                variant="outline"
                size="sm"
                leftIcon={<Edit3 className="w-3.5 h-3.5" />}
                onClick={openEditModal}
              >
                Edit Room & Hostel
              </Button>
              <Button
                fullWidth
                variant={student.status === 'Active' ? 'danger' : 'secondary'}
                size="sm"
                onClick={toggleAccountStatus}
              >
                {student.status === 'Active' ? 'Suspend Student Account' : 'Activate Account'}
              </Button>
            </div>
          </Card>

          {/* Right Main Column: Tabbed Views */}
          <div className="lg:col-span-2 space-y-4">
            <Tabs
              tabs={[
                { id: 'info', label: 'Information' },
                { id: 'bookings', label: 'Booking History', count: bookings.length },
                { id: 'payments', label: 'Payment History', count: payments.length },
                { id: 'tokens', label: 'Token History', count: tokenAttempts.length },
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
                      <span className="font-semibold text-gray-900">{student.email || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block text-[10px] uppercase font-semibold">Phone Number</span>
                      <span className="font-semibold text-gray-900">{student.phone || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block text-[10px] uppercase font-semibold">Hostel Block</span>
                      <span className="font-semibold text-gray-900">{student.hostel}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block text-[10px] uppercase font-semibold">Room</span>
                      <span className="font-semibold text-gray-900">{student.roomNumber}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block text-[10px] uppercase font-semibold">Roll Number</span>
                      <span className="font-semibold text-gray-900 font-mono">{student.rollNumber}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block text-[10px] uppercase font-semibold">Account Status</span>
                      <span className="font-semibold text-gray-900">{student.status}</span>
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
                  {bookings.length === 0 ? (
                    <p className="text-xs text-gray-500 py-4 text-center">No booking records found.</p>
                  ) : (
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
                        {bookings.map((b) => (
                          <TableRow key={b.id}>
                            <TableCell className="font-mono text-xs font-semibold text-blue-700">{b.bookingRef}</TableCell>
                            <TableCell><Badge variant="primary" size="sm">{b.mealType}</Badge></TableCell>
                            <TableCell className="text-xs text-gray-600">{b.date}</TableCell>
                            <TableCell className="font-semibold text-gray-900">₹{b.amountPaid}</TableCell>
                            <TableCell>
                              <Badge variant={b.status === 'Booked' ? 'secondary' : b.status === 'Consumed' ? 'neutral' : 'error'}>
                                {b.status}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            )}

            {/* TAB 3: Payments */}
            {activeTab === 'payments' && (
              <Card>
                <CardHeader title="Payment History" subtitle="Meal booking and plan payments" />
                <CardContent className="pt-1">
                  {payments.length === 0 ? (
                    <p className="text-xs text-gray-500 py-4 text-center">No payment records found.</p>
                  ) : (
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
                        {payments.map((p) => (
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
                  )}
                </CardContent>
              </Card>
            )}

            {/* TAB 4: Tokens */}
            {activeTab === 'tokens' && (
              <Card>
                <CardHeader title="QR Token Scan Attempts" subtitle="Verification logs at mess stations" />
                <CardContent className="pt-1">
                  {tokenAttempts.length === 0 ? (
                    <p className="text-xs text-gray-500 py-4 text-center">No token scan history found.</p>
                  ) : (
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
                        {tokenAttempts.map((t) => (
                          <TableRow key={t.id}>
                            <TableCell className="font-mono text-xs font-semibold text-blue-700 truncate max-w-[140px]">{t.tokenCode}</TableCell>
                            <TableCell><Badge variant="primary" size="sm">{t.mealType}</Badge></TableCell>
                            <TableCell className="text-xs text-gray-600">{t.scannedAt}</TableCell>
                            <TableCell>
                              <Badge variant={t.status === 'Success' ? 'secondary' : 'error'}>{t.status}</Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Edit Hostel & Room Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={`Update Hostel & Room — ${student.name}`}
        maxWidth="sm"
      >
        <form onSubmit={handleSaveProfile} className="space-y-4 pt-1">
          <Input
            name="hostel"
            label="Hostel Block"
            placeholder="e.g. Boys Hostel A"
            value={editHostel}
            onChange={(e) => setEditHostel(e.target.value)}
            leftIcon={<Building2 className="w-4 h-4 text-slate-400" />}
          />
          <Input
            name="room"
            label="Room Number"
            placeholder="e.g. A-204"
            value={editRoom}
            onChange={(e) => setEditRoom(e.target.value)}
            leftIcon={<Home className="w-4 h-4 text-slate-400" />}
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsEditModalOpen(false)}
              disabled={isSavingProfile}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={isSavingProfile}
            >
              {isSavingProfile ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Modal>
    </AdminShell>
  );
}
