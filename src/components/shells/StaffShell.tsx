'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useClerk } from '@clerk/nextjs';
import { cn } from '@/lib/utils';
import { QrCode, History, LogOut, UtensilsCrossed } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Typography } from '@/components/ui/Typography';
import { currentStaff } from '@/data/mockData';

export interface StaffShellProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

export const StaffShell: React.FC<StaffShellProps> = ({
  children,
  title = 'Gate Terminal A',
  subtitle = 'Visvesvaraya Mess · Gate 1 Entry',
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useClerk();

  const handleLogout = async () => {
    await signOut({ redirectUrl: '/login' });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200 shadow-xs">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          {/* Brand + Title */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-600 text-white rounded-lg flex items-center justify-center shrink-0 shadow-xs">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <Typography variant="h6" color="primary" className="font-bold">
                  {title}
                </Typography>
                <span className="bg-emerald-50 text-emerald-700 text-[10px] font-semibold px-1.5 py-0.5 rounded border border-emerald-200">ONLINE</span>
              </div>
              <Typography variant="caption" color="muted" className="hidden sm:block">
                {subtitle}
              </Typography>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            <Link
              href="/dashboard/staff/scanner"
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors',
                pathname === '/dashboard/staff/scanner'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              )}
            >
              <QrCode className="w-4 h-4" />
              Scanner
            </Link>
            <Link
              href="/dashboard/staff/history"
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors',
                pathname === '/dashboard/staff/history'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              )}
            >
              <History className="w-4 h-4" />
              Scan Logs
            </Link>
          </nav>

          {/* Right: Staff Identity */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:block text-right">
              <p className="text-xs font-semibold text-slate-900 leading-none">{currentStaff.name}</p>
              <p className="text-[10px] text-slate-500 font-mono leading-none mt-1">{currentStaff.employeeId}</p>
            </div>
            <Avatar
              src={currentStaff.avatarUrl}
              name={currentStaff.name}
              size="sm"
              status="active"
            />
            <button
              onClick={handleLogout}
              title="Sign Out"
              className="hidden md:flex p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 pb-20 md:pb-8">
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 z-40 w-full bg-white border-t border-slate-200 shadow-lg">
        <div className="flex items-center justify-around px-2 py-1.5">
          <Link
            href="/dashboard/staff/scanner"
            className={cn(
              'flex flex-col items-center py-1 px-3 rounded-lg transition-colors',
              pathname === '/dashboard/staff/scanner'
                ? 'text-emerald-700 font-semibold'
                : 'text-slate-500 hover:text-slate-900'
            )}
          >
            <QrCode className="w-4 h-4" />
            <span className="text-[10px] mt-0.5">Scanner</span>
          </Link>

          <Link
            href="/dashboard/staff/history"
            className={cn(
              'flex flex-col items-center py-1 px-3 rounded-lg transition-colors',
              pathname === '/dashboard/staff/history'
                ? 'text-emerald-700 font-semibold'
                : 'text-slate-500 hover:text-slate-900'
            )}
          >
            <History className="w-4 h-4" />
            <span className="text-[10px] mt-0.5">Scan Logs</span>
          </Link>

          <button
            onClick={handleLogout}
            className="flex flex-col items-center py-1 px-3 text-slate-500 hover:text-red-600 transition-colors rounded-lg cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-[10px] mt-0.5">Sign Out</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
