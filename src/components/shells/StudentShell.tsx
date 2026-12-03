'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useClerk, useUser } from '@clerk/nextjs';
import { useUserStore } from '@/store/useUserStore';
import { cn } from '@/lib/utils';
import {
  Home,
  UtensilsCrossed,
  QrCode,
  History,
  User,
  ArrowLeft,
  LogOut,
} from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';

export interface StudentShellProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  backHref?: string;
  backLabel?: string;
  onBack?: () => void;
  action?: React.ReactNode;
}

function isNavItemActive(href: string, pathname: string): boolean {
  if (href === '/dashboard/student') {
    return pathname === '/dashboard/student';
  }
  if (href === '/dashboard/student/book') {
    return (
      pathname.startsWith('/dashboard/student/book') ||
      pathname.startsWith('/dashboard/student/payment') ||
      pathname.startsWith('/user/meal-settings')
    );
  }
  if (href === '/dashboard/student/qr') {
    return (
      pathname.startsWith('/dashboard/student/qr') ||
      pathname.startsWith('/dashboard/student/token')
    );
  }
  if (href === '/dashboard/student/history') {
    return (
      pathname.startsWith('/dashboard/student/history') ||
      pathname.startsWith('/dashboard/student/bookings') ||
      pathname.startsWith('/dashboard/student/booking-details') ||
      pathname.startsWith('/user/meal-bookings')
    );
  }
  return pathname.startsWith(href);
}

export const StudentShell: React.FC<StudentShellProps> = ({
  children,
  title,
  subtitle,
  showBack = false,
  backHref = '/dashboard/student',
  backLabel = 'Back to Dashboard',
  onBack,
  action,
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useClerk();
  const { user: clerkUser } = useUser();
  const storeUser = useUserStore((state) => state.user);
  const resetStore = useUserStore((state) => state.reset);

  const studentName =
    storeUser?.name ||
    clerkUser?.fullName ||
    `${clerkUser?.firstName || ''} ${clerkUser?.lastName || ''}`.trim() ||
    'Student';
  const studentRoll = storeUser?.rollNumber || '';
  const studentHostel = storeUser?.hostel || 'Campus Mess Portal';
  const avatarUrl = clerkUser?.imageUrl || undefined;

  const navItems = [
    { label: 'Home', href: '/dashboard/student', icon: Home },
    { label: 'Book Meal', href: '/dashboard/student/book', icon: UtensilsCrossed },
    { label: 'QR Pass', href: '/dashboard/student/qr', icon: QrCode },
    { label: 'History', href: '/dashboard/student/history', icon: History },
    { label: 'Profile', href: '/dashboard/student/profile', icon: User },
  ];

  const handleSignOut = async () => {
    resetStore();
    await signOut({ redirectUrl: '/login' });
  };

  const handleBackClick = () => {
    if (onBack) {
      onBack();
      return;
    }
    router.push(backHref);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      {/* Top Header */}
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          {/* Brand — always visible so user never loses home anchor */}
          <Link
            href="/dashboard/student"
            className="flex items-center gap-2.5 shrink-0 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <div className="w-8 h-8 bg-slate-900 text-white rounded-lg flex items-center justify-center shrink-0">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight text-slate-900 leading-none block">
                MessPass
              </span>
              <span className="text-[11px] font-medium text-slate-500 leading-none block mt-0.5 truncate max-w-[140px]">
                {studentHostel}
              </span>
            </div>
          </Link>

          {/* Center: Desktop Navigation */}
          <nav aria-label="Student portal navigation" className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = isNavItemActive(item.href, pathname);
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

          {/* Right: Student Identity + Sign Out */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/dashboard/student/profile"
              className="flex items-center gap-2.5 px-2 py-1 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <div className="hidden sm:block text-right">
                <p className="text-xs font-semibold text-slate-900 leading-none">
                  {studentName.split(' ')[0]}
                </p>
                {studentRoll ? (
                  <p className="text-[11px] font-mono text-slate-500 leading-none mt-1">
                    {studentRoll}
                  </p>
                ) : (
                  <p className="text-[11px] text-slate-500 leading-none mt-1">Student</p>
                )}
              </div>
              <Avatar src={avatarUrl} name={studentName} size="sm" status="active" />
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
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
                  {onBack ? (
                    <button
                      type="button"
                      onClick={handleBackClick}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>{backLabel}</span>
                    </button>
                  ) : (
                    <Link
                      href={backHref}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>{backLabel}</span>
                    </Link>
                  )}
                </div>
              )}
              {title && (
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="text-sm text-slate-500">{subtitle}</p>
              )}
            </div>
            {action && <div className="shrink-0">{action}</div>}
          </div>
        )}

        {children}
      </main>

      {/* Mobile Bottom Bar Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-xs border-t border-slate-200"
      >
        <div className="max-w-lg mx-auto px-2 py-1.5 flex items-center justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = isNavItemActive(item.href, pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'flex flex-col items-center justify-center min-h-[44px] min-w-[56px] px-2 py-1 rounded-lg transition-colors select-none',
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
        </div>
      </nav>
    </div>
  );
};
