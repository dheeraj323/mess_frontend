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
  title = 'Scanner Terminal',
  subtitle = 'Station A · Main Mess Hall',
}) => {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    router.push('/staff/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          {/* Brand + Title */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-600 text-white rounded-lg flex items-center justify-center shrink-0">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">{title}</p>
              <p className="text-xs text-gray-500 hidden sm:block">{subtitle}</p>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-0.5">
            <Link
              href="/staff/scanner"
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                pathname === '/staff/scanner'
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
              )}
            >
              <QrCode className="w-4 h-4" />
              Scanner
            </Link>
            <Link
              href="/staff/history"
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                pathname === '/staff/history'
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
              )}
            >
              <History className="w-4 h-4" />
              History
            </Link>
          </nav>

          {/* Right: Staff Identity */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold text-gray-900">{currentStaff.name}</p>
              <p className="text-xs text-gray-400 font-mono">{currentStaff.employeeId}</p>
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
              className="hidden md:flex p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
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
      <nav className="md:hidden fixed bottom-0 z-40 w-full bg-white border-t border-gray-200">
        <div className="flex items-center justify-around px-2 py-2">
          <Link
            href="/staff/scanner"
            className={cn(
              'flex flex-col items-center py-1 px-4 rounded-lg transition-colors',
              pathname === '/staff/scanner'
                ? 'text-emerald-600'
                : 'text-gray-400 hover:text-gray-700'
            )}
          >
            <QrCode className={cn('w-5 h-5', pathname === '/staff/scanner' && 'stroke-[2.25]')} />
            <span className="text-[10px] mt-1 font-medium">Scanner</span>
          </Link>

          <Link
            href="/staff/history"
            className={cn(
              'flex flex-col items-center py-1 px-4 rounded-lg transition-colors',
              pathname === '/staff/history'
                ? 'text-emerald-600'
                : 'text-gray-400 hover:text-gray-700'
            )}
          >
            <History className={cn('w-5 h-5', pathname === '/staff/history' && 'stroke-[2.25]')} />
            <span className="text-[10px] mt-1 font-medium">History</span>
          </Link>

          <button
            onClick={handleLogout}
            className="flex flex-col items-center py-1 px-4 text-gray-400 hover:text-red-500 transition-colors rounded-lg"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-[10px] mt-1 font-medium">Sign Out</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
