'use client';

import React, { useState } from 'react';
import { AdminShell } from '@/components/shells/AdminShell';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Toast } from '@/components/ui/Toast';
import { Settings as SettingsIcon, Save, Bell, Shield, Database } from 'lucide-react';

export default function AdminSettingsPage() {
  const [showToast, setShowToast] = useState(false);
  const [systemName, setSystemName] = useState('MessPass Campus System');
  const [campusName, setCampusName] = useState('Central Engineering Campus');
  const [autoRefund, setAutoRefund] = useState('enabled');

  const handleSave = () => {
    setShowToast(true);
    setTimeout(() => setShowToast(false), 4000);
  };

  return (
    <AdminShell
      title="Admin System Settings"
      subtitle="Configure campus system name, notification alerts, and administrative rules"
    >
      {showToast && (
        <Toast
          type="success"
          title="System Settings Saved"
          message="Updated administrative configuration and rule thresholds."
          onClose={() => setShowToast(false)}
        />
      )}

      <div className="space-y-6">
        {/* System Branding & Campus Info */}
        <Card>
          <CardHeader
            title="System Branding & Campus Info"
            subtitle="Identification details displayed across student & staff portals"
            action={<SettingsIcon className="w-5 h-5 text-[#4f46e5]" />}
          />
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <Input
              label="System Title"
              value={systemName}
              onChange={(e) => setSystemName(e.target.value)}
            />
            <Input
              label="Campus Name"
              value={campusName}
              onChange={(e) => setCampusName(e.target.value)}
            />
          </CardContent>
        </Card>

        {/* System Automation Rules */}
        <Card>
          <CardHeader
            title="Automated Wallet & Pass Rules"
            subtitle="Configure refund and pass expiration rules"
            action={<Shield className="w-5 h-5 text-[#006c49]" />}
          />
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <Select
              label="Automated Pass Refund on Cutoff"
              value={autoRefund}
              onChange={(e) => setAutoRefund(e.target.value)}
              options={[
                { value: 'enabled', label: 'Enabled (Auto-refund wallet if cancelled in time)' },
                { value: 'disabled', label: 'Disabled (Manual refund review required)' },
              ]}
            />
            <Select
              label="Scan Pass Validity Window"
              defaultValue="30"
              options={[
                { value: '15', label: '15 Minutes around session start' },
                { value: '30', label: '30 Minutes around session start (Recommended)' },
                { value: '60', label: '60 Minutes around session start' },
              ]}
            />
          </CardContent>

          <CardFooter>
            <Button
              variant="primary"
              size="md"
              leftIcon={<Save className="w-4 h-4" />}
              onClick={handleSave}
            >
              Save Admin Settings
            </Button>
          </CardFooter>
        </Card>
      </div>
    </AdminShell>
  );
}
