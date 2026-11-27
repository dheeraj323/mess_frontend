'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useClerk } from '@clerk/nextjs';
import { StudentShell } from '@/components/shells/StudentShell';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Toast } from '@/components/ui/Toast';
import { currentStudent } from '@/data/mockData';
import { KeyRound, LogOut, Phone, Mail, Building, Lock, ShieldCheck } from 'lucide-react';

export default function StudentProfilePage() {
  const router = useRouter();
  const { signOut } = useClerk();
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

  const handleLogout = async () => {
    await signOut({ redirectUrl: '/login' });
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
        <Card className="text-center p-6 space-y-4">
          <Avatar
            src={currentStudent.avatarUrl}
            name={currentStudent.name}
            size="xl"
            status="active"
            className="mx-auto"
          />
          <div>
            <h2 className="text-xl font-bold text-gray-900">{currentStudent.name}</h2>
            <p className="text-sm text-gray-500 font-mono mt-0.5">{currentStudent.rollNumber}</p>
            <div className="flex items-center justify-center gap-2 mt-2">
              <Badge variant="primary">{currentStudent.hostel}</Badge>
              <Badge variant="neutral">Room {currentStudent.roomNumber}</Badge>
              <Badge variant="secondary">Active Account</Badge>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 text-sm text-gray-600 space-y-2 text-left">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-gray-400" />
                <span>Email:</span>
              </div>
              <span className="font-medium text-gray-900">{currentStudent.email}</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-gray-400" />
                <span>Phone:</span>
              </div>
              <span className="font-medium text-gray-900">{currentStudent.phone}</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building className="w-4 h-4 text-gray-400" />
                <span>Meal Plan:</span>
              </div>
              <span className="font-medium text-gray-900">{currentStudent.mealPlan}</span>
            </div>
          </div>
        </Card>

        {/* Active Subscription Summary */}
        <Card className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white p-5 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-200" />
              <span className="text-xs font-semibold uppercase text-emerald-100 tracking-wider">
                Subscription Status
              </span>
            </div>
            <Badge className="bg-white text-emerald-800 border-transparent font-bold">Active</Badge>
          </div>
          <p className="text-lg font-bold text-white">{currentStudent.mealPlan}</p>
          <p className="text-xs text-emerald-100">Includes 3 meals daily at {currentStudent.hostel} Mess</p>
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
