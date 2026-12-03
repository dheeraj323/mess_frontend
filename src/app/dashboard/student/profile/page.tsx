'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useClerk, useUser } from '@clerk/nextjs';
import { StudentShell } from '@/components/shells/StudentShell';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Toast } from '@/components/ui/Toast';
import { useUserStore } from '@/store/useUserStore';
import {
  KeyRound,
  LogOut,
  Phone,
  Mail,
  Building,
  Lock,
  ShieldCheck,
  Hash,
  DoorOpen,
  ArrowRight,
  Utensils,
} from 'lucide-react';

const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/$/, '');

interface BookingSummary {
  total: number;
  active: number;
  consumed: number;
}

export default function StudentProfilePage() {
  const { signOut } = useClerk();
  const { user: clerkUser } = useUser();
  const storeUser = useUserStore((state) => state.user);
  const resetStore = useUserStore((state) => state.reset);

  const userId = storeUser?.user_id ?? storeUser?.userId ?? storeUser?.id;

  const [stats, setStats] = useState<BookingSummary>({ total: 0, active: 0, consumed: 0 });
  const [statsLoading, setStatsLoading] = useState(true);

  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [isUpdatingPass, setIsUpdatingPass] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; title: string; message: string } | null>(null);

  useEffect(() => {
    if (!userId) {
      const timer = setTimeout(() => setStatsLoading(false), 0);
      return () => clearTimeout(timer);
    }

    let cancelled = false;
    async function loadSummary() {
      try {
        const res = await fetch(`${API_URL}/user/meal-bookings/history?userId=${userId}`);
        if (res.ok) {
          const data = await res.json();
          const list: Array<{ status?: string }> = Array.isArray(data?.bookings) ? data.bookings : [];
          if (!cancelled) {
            setStats({
              total: list.length,
              active: list.filter((b) => b.status === 'Booked').length,
              consumed: list.filter((b) => b.status === 'Consumed').length,
            });
          }
        }
      } catch {
        // Non-fatal: leave counts at 0
      } finally {
        if (!cancelled) setStatsLoading(false);
      }
    }

    loadSummary();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const studentName =
    storeUser?.name ||
    clerkUser?.fullName ||
    `${clerkUser?.firstName || ''} ${clerkUser?.lastName || ''}`.trim() ||
    'Student';
  const studentEmail =
    storeUser?.email || clerkUser?.primaryEmailAddress?.emailAddress || 'Not provided';
  const studentRoll = storeUser?.rollNumber || 'Not assigned';
  const studentHostel = storeUser?.hostel || 'Not assigned';
  const studentRoom = storeUser?.roomNumber || 'Not assigned';
  const studentPhone =
    storeUser?.phoneNumber ||
    clerkUser?.primaryPhoneNumber?.phoneNumber ||
    'Not provided';
  const avatarUrl = clerkUser?.imageUrl || undefined;
  const passwordEnabled = Boolean(clerkUser?.passwordEnabled);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass !== confirmPass) {
      setToast({
        type: 'error',
        title: 'Mismatch',
        message: 'New password and confirmation do not match.',
      });
      return;
    }
    if (!clerkUser) return;

    setIsUpdatingPass(true);
    try {
      await clerkUser.updatePassword({
        currentPassword: currentPass,
        newPassword: newPass,
      });
      setPasswordModalOpen(false);
      setCurrentPass('');
      setNewPass('');
      setConfirmPass('');
      setToast({
        type: 'success',
        title: 'Password Updated',
        message: 'Your account password has been updated.',
      });
    } catch (err: unknown) {
      const clerkErr = err as { errors?: Array<{ longMessage?: string; message?: string }>; message?: string };
      const msg =
        clerkErr?.errors?.[0]?.longMessage ||
        clerkErr?.errors?.[0]?.message ||
        clerkErr?.message ||
        'Could not update password.';
      setToast({
        type: 'error',
        title: 'Update Failed',
        message: msg,
      });
    } finally {
      setIsUpdatingPass(false);
    }
  };

  const handleLogout = async () => {
    resetStore();
    await signOut({ redirectUrl: '/login' });
  };

  return (
    <StudentShell
      title="Profile"
      subtitle="Resident details, meal pass activity, and account security."
    >
      {toast && (
        <div className="mb-4">
          <Toast
            type={toast.type}
            title={toast.title}
            message={toast.message}
            onClose={() => setToast(null)}
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Resident Identity Card */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-4">
            <Avatar src={avatarUrl} name={studentName} size="lg" status="active" />
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-slate-900 truncate">{studentName}</h2>
              <p className="text-xs font-mono text-slate-500 mt-0.5">{studentRoll}</p>
              <div className="mt-2">
                <Badge variant="primary" size="sm">Active Student</Badge>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                Email
              </span>
              <span className="font-medium text-slate-900 truncate max-w-[200px]">
                {studentEmail}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                Phone
              </span>
              <span className="font-medium text-slate-900">{studentPhone}</span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 flex items-center gap-2">
                <Building className="w-3.5 h-3.5 text-slate-400" />
                Hostel
              </span>
              <span className="font-medium text-slate-900">{studentHostel}</span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 flex items-center gap-2">
                <DoorOpen className="w-3.5 h-3.5 text-slate-400" />
                Room
              </span>
              <span className="font-medium text-slate-900">{studentRoom}</span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 flex items-center gap-2">
                <Hash className="w-3.5 h-3.5 text-slate-400" />
                Roll Number
              </span>
              <span className="font-mono font-medium text-slate-900">{studentRoll}</span>
            </div>
          </div>
        </div>

        {/* Right: Activity Summary & Account Controls */}
        <div className="lg:col-span-7 space-y-4">
          {/* Dining Activity */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Meal Pass Activity</h3>
              <Link
                href="/dashboard/student/history"
                className="text-xs font-semibold text-emerald-700 hover:underline inline-flex items-center gap-1"
              >
                <span>View history</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 bg-slate-50 border border-slate-200/70 rounded-lg">
                <p className="text-[11px] text-slate-500">Total Booked</p>
                <p className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">
                  {statsLoading ? '—' : stats.total}
                </p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200/70 rounded-lg">
                <p className="text-[11px] text-slate-500">Active Passes</p>
                <p className="text-xl font-bold text-emerald-700 tabular-nums mt-0.5">
                  {statsLoading ? '—' : stats.active}
                </p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200/70 rounded-lg">
                <p className="text-[11px] text-slate-500">Consumed</p>
                <p className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">
                  {statsLoading ? '—' : stats.consumed}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <Link href="/dashboard/student/book">
                <Button variant="primary" size="sm" leftIcon={<Utensils className="w-3.5 h-3.5" />}>
                  Book a Meal
                </Button>
              </Link>
              <Link href="/dashboard/student/qr">
                <Button variant="outline" size="sm">Open Today&apos;s QR Pass</Button>
              </Link>
            </div>
          </div>

          {/* Security & Session */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Account &amp; Security</h3>

            <div className="p-3.5 bg-slate-50 border border-slate-200/70 rounded-lg flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-900">Authentication</p>
                  <p className="text-slate-500">
                    {passwordEnabled
                      ? 'Email and password sign-in enabled'
                      : 'Managed via connected single sign-on'}
                  </p>
                </div>
              </div>
              {passwordEnabled && (
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<KeyRound className="w-3.5 h-3.5" />}
                  onClick={() => setPasswordModalOpen(true)}
                >
                  Change Password
                </Button>
              )}
            </div>

            <div className="pt-1">
              <Button
                variant="danger"
                size="md"
                leftIcon={<LogOut className="w-4 h-4" />}
                onClick={handleLogout}
              >
                Sign Out of MessPass
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Real Clerk Password Update Modal (only opened if passwordEnabled) */}
      <Modal
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        title="Change Account Password"
        subtitle="Update your MessPass sign-in password"
      >
        <form onSubmit={handleChangePassword} className="space-y-3">
          <Input
            label="Current Password"
            type="password"
            placeholder="Enter current password"
            value={currentPass}
            onChange={(e) => setCurrentPass(e.target.value)}
            leftIcon={<Lock className="w-4 h-4" />}
            required
          />
          <Input
            label="New Password"
            type="password"
            placeholder="Minimum 8 characters"
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
            leftIcon={<Lock className="w-4 h-4" />}
            required
          />
          <Input
            label="Confirm New Password"
            type="password"
            placeholder="Re-enter new password"
            value={confirmPass}
            onChange={(e) => setConfirmPass(e.target.value)}
            leftIcon={<Lock className="w-4 h-4" />}
            required
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setPasswordModalOpen(false)}
              disabled={isUpdatingPass}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isUpdatingPass}>
              Update Password
            </Button>
          </div>
        </form>
      </Modal>
    </StudentShell>
  );
}
