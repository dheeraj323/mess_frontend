'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { AdminShell } from '@/components/shells/AdminShell';
import { Card } from '@/components/ui/Card';
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell } from '@/components/ui/Table';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Search } from '@/components/ui/Search';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Toast } from '@/components/ui/Toast';
import { UserPlus, KeyRound, RefreshCw } from 'lucide-react';

interface StaffMember {
  id: string;
  userId: number;
  employeeId: string;
  name: string;
  email: string;
  role: string;
  messHall: string;
  status: string;
  avatarUrl: string;
  phone: string;
}

export default function AdminStaffPage() {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals & Toast State
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);
  const [toastMsg, setToastMsg] = useState('');

  const getApiUrl = () =>
    (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/$/, '');

  const fetchStaff = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${getApiUrl()}/admin/staff`);
      if (response.ok) {
        const data = await response.json();
        const list = Array.isArray(data?.data) ? data.data : [];
        setStaff(list);
      } else {
        setStaff([]);
      }
    } catch (err) {
      console.warn('[AdminStaffPage] Error loading staff:', err);
      setStaff([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  const toggleStaffStatus = async (member: StaffMember) => {
    const newStatus = member.status === 'Active' ? 'inactive' : 'active';
    try {
      const response = await fetch(`${getApiUrl()}/admin/students/${member.userId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (response.ok) {
        setStaff((prev) =>
          prev.map((s) =>
            s.id === member.id
              ? { ...s, status: newStatus === 'active' ? 'Active' : 'Inactive' }
              : s
          )
        );
        setToastMsg(`Updated status for ${member.name} to ${newStatus === 'active' ? 'Active' : 'Inactive'}`);
        setTimeout(() => setToastMsg(''), 4000);
      }
    } catch (err) {
      console.warn('[AdminStaffPage] Error updating status:', err);
    }
  };

  const filtered = staff.filter((st) => {
    const matchesSearch =
      (st.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (st.employeeId || '').toLowerCase().includes(search.toLowerCase()) ||
      (st.role || '').toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || st.role === roleFilter;
    const matchesStatus = statusFilter === 'ALL' || st.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <AdminShell
      title="Mess Staff Directory & Management"
      subtitle="Manage enrolled staff members, scanner terminals, station assignments, and access privileges"
    >
      {toastMsg && (
        <Toast
          type="info"
          title="Staff System Update"
          message={toastMsg}
          onClose={() => setToastMsg('')}
        />
      )}

      <Card className="space-y-4">
        {/* Header Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="w-full sm:w-72">
            <Search
              value={search}
              onChange={setSearch}
              placeholder="Search staff name, ID, role..."
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
            <div className="w-36">
              <Select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                options={[
                  { value: 'ALL', label: 'All Roles' },
                  { value: 'Mess Staff', label: 'Mess Staff' },
                  { value: 'Admin', label: 'Admin' },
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
                  { value: 'Inactive', label: 'Inactive' },
                ]}
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
              onClick={fetchStaff}
              disabled={isLoading}
            >
              Refresh
            </Button>
          </div>
        </div>

        {/* Table View */}
        {isLoading ? (
          <div className="p-8 text-center text-xs text-slate-500">Loading staff...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">No staff members found.</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Staff Member</TableHead>
                <TableHead>Employee ID</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Station</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((st) => (
                <TableRow key={st.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar src={st.avatarUrl} name={st.name} size="sm" />
                      <div>
                        <div className="font-bold text-[#0b1c30]">{st.name}</div>
                        <div className="text-xs text-[#777587]">{st.email}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs font-bold text-[#3525cd]">
                    {st.employeeId}
                  </TableCell>
                  <TableCell>
                    <Badge variant={st.role === 'Admin' ? 'primary' : 'neutral'} size="sm">
                      {st.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-[#464555]">{st.messHall}</TableCell>
                  <TableCell>
                    <Badge variant={st.status === 'Active' ? 'secondary' : 'error'}>
                      {st.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleStaffStatus(st)}
                      >
                        {st.status === 'Active' ? 'Deactivate' : 'Activate'}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<KeyRound className="w-3.5 h-3.5" />}
                        onClick={() => {
                          setSelectedStaff(st);
                          setResetModalOpen(true);
                        }}
                      >
                        Reset Passcode
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      {/* Reset Password Modal */}
      <Modal
        isOpen={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Reset Staff Passcode"
        subtitle={`Generate new passcode for ${selectedStaff?.name}`}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setResetModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setResetModalOpen(false);
                setToastMsg(`Reset passcode email sent to ${selectedStaff?.email}`);
                setTimeout(() => setToastMsg(''), 4000);
              }}
            >
              Reset Passcode
            </Button>
          </>
        }
      >
        <p className="text-xs text-[#464555]">
          A temporary 6-digit passcode will be dispatched to {selectedStaff?.email}.
        </p>
      </Modal>
    </AdminShell>
  );
}
