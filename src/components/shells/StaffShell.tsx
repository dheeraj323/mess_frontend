'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useClerk, useUser } from '@clerk/nextjs';
import { useUserStore } from '@/store/useUserStore';
import { cn } from '@/lib/utils';
import { QrCode, History, LogOut, UtensilsCrossed, ArrowLeft } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';

export interface StaffShellProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  showBack?: boolean;
  backHref?: string;
  backLabel?: string;
}

function isStaffNavActive(href: string, pathname: string): boolean {
  if (href === '/dashboard/staff/scanner') {
    return (
      pathname === '/dashboard/staff' ||
      pathname.startsWith('/dashboard/staff/scanner') ||
      pathname.startsWith('/dashboard/staff/verification')
    );
  }
  return pathname.startsWith(href);
}

export const StaffShell: React.FC<StaffShellProps> = ({
  children,
  title,
  subtitle,
  action,
  showBack = false,
  backHref = '/dashboard/staff/scanner',
  backLabel = 'Back to Scanner',
}) => {
  const pathname = usePathname();
  const { signOut } = useClerk();
  const { user: clerkUser } = useUser();
  const storeUser = useUserStore((state) => state.user);
  const resetStore = useUserStore((state) => state.reset);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const syncOnline = () => setIsOnline(navigator.onLine);
    syncOnline();
    window.addEventListener('online', syncOnline);
    window.addEventListener('offline', syncOnline);
    return () => {
      window.removeEventListener('online', syncOnline);
      window.removeEventListener('offline', syncOnline);
    };
  }, []);

  const staffName =
    storeUser?.name ||
    clerkUser?.fullName ||
    `${clerkUser?.firstName || ''} ${clerkUser?.lastName || ''}`.trim() ||
    'Gate Staff';
  const staffCode = storeUser?.rollNumber || storeUser?.email || 'Mess Staff';
  const staffHostel = storeUser?.hostel || 'Main Mess Gate';
  const avatarUrl = clerkUser?.imageUrl || undefined;

  const navItems = [
    { label: 'Scanner', href: '/dashboard/staff/scanner', icon: QrCode },
    { label: 'Scan Logs', href: '/dashboard/staff/history', icon: History },
  ];

  const handleLogout = async () => {
    resetStore();
    await signOut({ redirectUrl: '/login' });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          {/* Brand */}
          <Link
            href="/dashboard/staff/scanner"
            className="flex items-center gap-2.5 shrink-0 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <div className="w-8 h-8 bg-slate-900 text-white rounded-lg flex items-center justify-center shrink-0">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold tracking-tight text-slate-900 leading-none">
                  MessPass Gate
                </span>
                <span
                  className={cn(
                    'inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded border',
                    isOnline
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-red-50 text-red-700 border-red-200'
                  )}
                >
                  <span
                    className={cn(
                      'w-1.5 h-1.5 rounded-full',
                      isOnline ? 'bg-emerald-500' : 'bg-red-500'
                    )}
                  />
                  {isOnline ? 'Online' : 'Offline'}
                </span>
              </div>
              <span className="text-[11px] font-medium text-slate-500 leading-none block mt-0.5 truncate max-w-[160px]">
                {staffHostel}
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav aria-label="Staff portal navigation" className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = isStaffNavActive(item.href, pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                    isActive
                      ? 'bg-slate-900 text-white font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  )}
                >
                  <Icon className={cn('w-3.5 h-3.5', isActive ? 'text-emerald-400' : 'text-slate-400')} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: Staff Identity + Sign Out */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden sm:block text-right">
              <p className="text-xs font-semibold text-slate-900 leading-none">{staffName}</p>
              <p className="text-[11px] text-slate-500 font-mono leading-none mt-1 truncate max-w-[140px]">
                {staffCode}
              </p>
            </div>
            <Avatar src={avatarUrl} name={staffName} size="sm" status={isOnline ? 'active' : 'inactive'} />
            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              aria-label="Sign Out"
              className="hidden md:inline-flex p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-10">
        {(showBack || title || action) && (
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1 min-w-0">
              {showBack && (
                <div>
                  <Link
                    href={backHref}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>{backLabel}</span>
                  </Link>
                </div>
              )}
              {title && (
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                  {title}
                </h1>
              )}
              {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
            </div>
            {action && <div className="shrink-0">{action}</div>}
          </div>
        )}

        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Mobile staff navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-xs border-t border-slate-200"
      >
        <div className="max-w-lg mx-auto px-2 py-1.5 flex items-center justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = isStaffNavActive(item.href, pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'flex flex-col items-center justify-center min-h-[44px] min-w-[72px] px-3 py-1 rounded-lg transition-colors select-none',
                  isActive
                    ? 'text-emerald-700 font-semibold'
                    : 'text-slate-500 hover:text-slate-900'
                )}
              >
                <Icon className={cn('w-4 h-4', isActive && 'text-emerald-600')} />
                <span className="text-[11px] mt-0.5 leading-none">{item.label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={handleLogout}
            className="flex flex-col items-center justify-center min-h-[44px] min-w-[72px] px-3 py-1 text-slate-500 hover:text-red-600 transition-colors rounded-lg cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-[11px] mt-0.5 leading-none">Sign Out</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
