'use client';

import React, { useState } from 'react';
import { AdminShell } from '@/components/shells/AdminShell';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { Settings as SettingsIcon, Save, Bell, Shield, Database, Sliders, CheckCircle2 } from 'lucide-react';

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

      <div className="space-y-6 max-w-5xl">
        {/* System Branding & Campus Info */}
        <Card variant="default" className="border border-slate-200 dark:border-slate-800 shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-500/10 rounded-xl text-blue-600 dark:text-blue-400 border border-blue-500/20">
                  <SettingsIcon className="w-5 h-5" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    System Branding & Campus Info
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Identification details displayed across student & staff portals
                  </CardDescription>
                </div>
              </div>
              <Badge variant="outline" className="text-xs">
                Branding
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4">
            <Input
              label="System Title"
              value={systemName}
              onChange={(e) => setSystemName(e.target.value)}
              placeholder="e.g. MessPass Campus System"
            />
            <Input
              label="Campus Name"
              value={campusName}
              onChange={(e) => setCampusName(e.target.value)}
              placeholder="e.g. Central Engineering Campus"
            />
          </CardContent>
        </Card>

        {/* System Automation Rules */}
        <Card variant="default" className="border border-slate-200 dark:border-slate-800 shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-500/10 rounded-xl text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    Automated Pass Rules
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Configure refund policies and pass validity check thresholds
                  </CardDescription>
                </div>
              </div>
              <Badge variant="secondary" className="text-xs">
                Automation
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4">
            <Select
              label="Automated Pass Refund on Cutoff"
              value={autoRefund}
              onChange={(e) => setAutoRefund(e.target.value)}
              options={[
                { value: 'enabled', label: 'Enabled (Auto-refund to account if cancelled in time)' },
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

          <CardFooter className="pt-4 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80">
            <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              Changes take effect immediately on save
            </span>
            <Button
              variant="primary"
              size="md"
              leftIcon={<Save className="w-4 h-4" />}
              onClick={handleSave}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-xs"
            >
              Save Admin Settings
            </Button>
          </CardFooter>
        </Card>
      </div>
    </AdminShell>
  );
}

