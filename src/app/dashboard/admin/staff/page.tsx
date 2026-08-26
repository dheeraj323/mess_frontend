'use client';

import React, { useState } from 'react';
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
import { mockStaffMembers } from '@/data/mockData';
import { Staff } from '@/types';
import { UserPlus, Edit, KeyRound, ShieldAlert, CheckCircle2, UserCheck } from 'lucide-react';

export default function AdminStaffPage() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals & Toast State
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [toastMsg, setToastMsg] = useState('');

  // Form Inputs
  const [staffName, setStaffName] = useState('');
  const [staffId, setStaffId] = useState('');
  const [staffRole, setStaffRole] = useState<'Mess Staff' | 'Mess Supervisor' | 'Admin'>('Mess Staff');

  const filtered = mockStaffMembers.filter((st) => {
    const matchesSearch =
      st.name.toLowerCase().includes(search.toLowerCase()) ||
      st.employeeId.toLowerCase().includes(search.toLowerCase()) ||
      st.role.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || st.role === roleFilter;
    const matchesStatus = statusFilter === 'ALL' || st.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName || !staffId) return;
    mockStaffMembers.push({
      id: `stf_${Date.now()}`,
      employeeId: staffId,
      name: staffName,
      email: `${staffName.toLowerCase().replace(' ', '.')}@campus.edu`,
      role: staffRole,
      messHall: 'Main Mess Hall - Station A',
      status: 'Active',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
      phone: '+91 94444 33333',
    });
    setAddModalOpen(false);
    setToastMsg(`Added staff member ${staffName}`);
    setTimeout(() => setToastMsg(''), 4000);
  };

  const toggleStaffStatus = (st: Staff) => {
    st.status = st.status === 'Active' ? 'Inactive' : 'Active';
    setToastMsg(`Updated status for ${st.name} to ${st.status}`);
    setTimeout(() => setToastMsg(''), 4000);
  };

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
                  { value: 'Mess Supervisor', label: 'Supervisor' },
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
              variant="primary"
              size="md"
              leftIcon={<UserPlus className="w-4 h-4" />}
              onClick={() => setAddModalOpen(true)}
            >
              Add Staff
            </Button>
          </div>
        </div>

        {/* Table View */}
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
      </Card>

      {/* Add Staff Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add New Staff Member"
        subtitle="Enroll mess station staff or supervisor"
      >
        <form onSubmit={handleAddStaff} className="space-y-3">
          <Input
            label="Staff Full Name"
            placeholder="e.g. Ramesh Kumar"
            value={staffName}
            onChange={(e) => setStaffName(e.target.value)}
            required
          />
          <Input
            label="Employee ID"
            placeholder="e.g. EMP-7704"
            value={staffId}
            onChange={(e) => setStaffId(e.target.value)}
            required
          />
          <Select
            label="Assigned Role"
            value={staffRole}
            onChange={(e) => setStaffRole(e.target.value as Staff['role'])}
            options={[
              { value: 'Mess Staff', label: 'Mess Staff (Scanner)' },
              { value: 'Mess Supervisor', label: 'Mess Supervisor' },
              { value: 'Admin', label: 'Admin' },
            ]}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Enroll Staff
            </Button>
          </div>
        </form>
      </Modal>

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
