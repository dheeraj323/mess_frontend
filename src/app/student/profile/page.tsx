'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { StudentShell } from '@/components/shells/StudentShell';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Toast } from '@/components/ui/Toast';
import { currentStudent, mockPayments } from '@/data/mockData';
import { Wallet, History, CreditCard, KeyRound, LogOut, Phone, Mail, Building, Lock } from 'lucide-react';

export default function StudentProfilePage() {
  const router = useRouter();
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass !== confirmPass) {
      setToastMessage('New passwords do not match!');
      return;
    }
    setPasswordModalOpen(false);
    setToastMessage('Password updated successfully!');
    setTimeout(() => setToastMessage(''), 4000);
  };

  const handleLogout = () => {
    router.push('/student/login');
  };

  return (
    <StudentShell title="Student Profile" showBack>
      <div className="space-y-4">
        {toastMessage && (
          <Toast
            type={toastMessage.includes('match') ? 'error' : 'success'}
            title={toastMessage.includes('match') ? 'Error' : 'Password Changed'}
            message={toastMessage}
            onClose={() => setToastMessage('')}
          />
        )}

        {/* Main Profile Info Card */}
        <Card className="text-center p-6 space-y-3">
          <Avatar
            src={currentStudent.avatarUrl}
            name={currentStudent.name}
            size="xl"
            status="active"
            className="mx-auto"
          />
          <div>
            <h2 className="text-xl font-extrabold text-[#0b1c30]">{currentStudent.name}</h2>
            <p className="text-xs font-semibold text-[#464555]">{currentStudent.rollNumber}</p>
            <div className="flex items-center justify-center gap-2 mt-2">
              <Badge variant="primary">{currentStudent.hostel}</Badge>
              <Badge variant="neutral">Room {currentStudent.roomNumber}</Badge>
              <Badge variant="secondary">Active Account</Badge>
            </div>
          </div>

          <div className="pt-3 border-t border-[#e2e8f0] text-xs text-[#464555] space-y-2 text-left">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#777587]" />
                <span>Email:</span>
              </div>
              <span className="font-bold text-[#0b1c30]">{currentStudent.email}</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#777587]" />
                <span>Phone:</span>
              </div>
              <span className="font-bold text-[#0b1c30]">{currentStudent.phone}</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building className="w-4 h-4 text-[#777587]" />
                <span>Meal Plan:</span>
              </div>
              <span className="font-bold text-[#0b1c30]">{currentStudent.mealPlan}</span>
            </div>
          </div>
        </Card>

        {/* Mess Wallet Summary */}
        <Card className="bg-[#4f46e5] text-white p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-[#dad7ff] tracking-wider">
              Mess Wallet Credit Balance
            </span>
            <Badge variant="secondary">Active</Badge>
          </div>
          <div className="text-3xl font-extrabold tracking-tight">₹{currentStudent.balance}</div>
          <Link href="/student/payment/success" className="block pt-1">
            <Button fullWidth variant="secondary" leftIcon={<CreditCard className="w-4 h-4" />}>
              Add Credits via UPI / Card
            </Button>
          </Link>
        </Card>

        {/* Profile Actions: Change Password & Logout */}
        <Card className="p-4 space-y-2">
          <Button
            fullWidth
            variant="outline"
            leftIcon={<KeyRound className="w-4 h-4" />}
            onClick={() => setPasswordModalOpen(true)}
          >
            Change Password
          </Button>

          <Button
            fullWidth
            variant="danger"
            leftIcon={<LogOut className="w-4 h-4" />}
            onClick={handleLogout}
          >
            Sign Out of MessPass
          </Button>
        </Card>

        {/* Change Password Modal */}
        <Modal
          isOpen={passwordModalOpen}
          onClose={() => setPasswordModalOpen(false)}
          title="Change Account Password"
          subtitle="Update your student portal password"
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
              placeholder="Enter new password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              leftIcon={<Lock className="w-4 h-4" />}
              required
            />
            <Input
              label="Confirm New Password"
              type="password"
              placeholder="Confirm new password"
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              leftIcon={<Lock className="w-4 h-4" />}
              required
            />

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setPasswordModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Update Password
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </StudentShell>
  );
}
