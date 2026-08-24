'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { QrCode, History, LogOut, UtensilsCrossed } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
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

  const handleLogout = () => {
    router.push('/staff/login');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full bg-slate-900 border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          {/* Brand + Title */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-600 text-white rounded-lg flex items-center justify-center shrink-0">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-bold text-white tracking-tight">{title}</p>
                <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-semibold px-1.5 py-0.2 rounded border border-emerald-500/30">ONLINE</span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">{subtitle}</p>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            <Link
              href="/staff/scanner"
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors',
                pathname === '/staff/scanner'
                  ? 'bg-slate-800 text-emerald-400'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              )}
            >
              <QrCode className="w-4 h-4" />
              Scanner
            </Link>
            <Link
              href="/staff/history"
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors',
                pathname === '/staff/history'
                  ? 'bg-slate-800 text-emerald-400'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              )}
            >
              <History className="w-4 h-4" />
              Scan Logs
            </Link>
          </nav>

          {/* Right: Staff Identity */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:block text-right">
              <p className="text-xs font-semibold text-white leading-none">{currentStaff.name}</p>
              <p className="text-[10px] text-slate-400 font-mono leading-none mt-1">{currentStaff.employeeId}</p>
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
              className="hidden md:flex p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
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
      <nav className="md:hidden fixed bottom-0 z-40 w-full bg-slate-900 border-t border-slate-800">
        <div className="flex items-center justify-around px-2 py-1.5">
          <Link
            href="/staff/scanner"
            className={cn(
              'flex flex-col items-center py-1 px-3 rounded-lg transition-colors',
              pathname === '/staff/scanner'
                ? 'text-emerald-400 font-semibold'
                : 'text-slate-400 hover:text-white'
            )}
          >
            <QrCode className="w-4 h-4" />
            <span className="text-[10px] mt-0.5">Scanner</span>
          </Link>

          <Link
            href="/staff/history"
            className={cn(
              'flex flex-col items-center py-1 px-3 rounded-lg transition-colors',
              pathname === '/staff/history'
                ? 'text-emerald-400 font-semibold'
                : 'text-slate-400 hover:text-white'
            )}
          >
            <History className="w-4 h-4" />
            <span className="text-[10px] mt-0.5">Scan Logs</span>
          </Link>

          <button
            onClick={handleLogout}
            className="flex flex-col items-center py-1 px-3 text-slate-400 hover:text-red-400 transition-colors rounded-lg cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-[10px] mt-0.5">Sign Out</span>
          </button>
        </div>
      </nav>
    </div>
  );
};


