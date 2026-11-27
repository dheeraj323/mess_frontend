'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Home, UtensilsCrossed, QrCode, History, User, ArrowLeft } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Typography } from '@/components/ui/Typography';
import { currentStudent } from '@/data/mockData';

export interface StudentShellProps {
  children: React.ReactNode;
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
}

export const StudentShell: React.FC<StudentShellProps> = ({
  children,
  title,
  showBack = false,
  onBack,
}) => {
  const pathname = usePathname();

  const navItems = [
    { label: 'Home', href: '/dashboard/student', icon: Home },
    { label: 'Book Meal', href: '/dashboard/student/book', icon: UtensilsCrossed },
    { label: 'QR Pass', href: '/dashboard/student/qr', icon: QrCode },
    { label: 'History', href: '/dashboard/student/history', icon: History },
    { label: 'Profile', href: '/dashboard/student/profile', icon: User },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      {/* Top Header */}
      <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200 shadow-xs">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          {/* Left: Brand / Back */}
          <div className="flex items-center gap-3">
            {showBack ? (
              <button
                onClick={onBack || (() => window.history.back())}
                className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                aria-label="Go back"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            ) : (
              <Link href="/dashboard/student" className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-emerald-600 text-white rounded-lg flex items-center justify-center shrink-0 shadow-xs">
                  <UtensilsCrossed className="w-4 h-4" />
                </div>
                <div>
                  <Typography variant="h6" color="primary" className="leading-none block font-bold">
                    MessPass
                  </Typography>
                  <Typography variant="caption" color="muted" className="text-[10px] leading-none block mt-0.5 font-semibold">
                    {currentStudent.hostel}
                  </Typography>
                </div>
              </Link>
            )}
            {title && showBack && (
              <Typography variant="h5" color="primary">
                {title}
              </Typography>
            )}
          </div>

          {/* Center: Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== '/dashboard/student' && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors',
                    isActive
                      ? 'bg-emerald-50 text-emerald-800 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  )}
                >
                  <Icon className={cn('w-4 h-4', isActive ? 'text-emerald-600' : 'text-slate-400')} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Student Profile Pill */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/dashboard/student/profile"
              className="flex items-center gap-2 px-2.5 py-1 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <div className="hidden sm:block text-right">
                <p className="text-xs font-semibold text-slate-800 leading-none">{currentStudent.name.split(' ')[0]}</p>
                <p className="text-[10px] font-mono text-slate-500 leading-none mt-1">{currentStudent.rollNumber}</p>
              </div>
              <Avatar
                src={currentStudent.avatarUrl}
                name={currentStudent.name}
                size="sm"
                status="active"
              />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 pb-20 md:pb-8">
        {children}
      </main>

      {/* Mobile Bottom Bar Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow-lg">
        <div className="max-w-md mx-auto px-2 py-1.5 flex items-center justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== '/dashboard/student' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex flex-col items-center justify-center py-1 px-3 rounded-lg transition-colors select-none',
                  isActive
                    ? 'text-emerald-700 font-bold'
                    : 'text-slate-500 hover:text-slate-900'
                )}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[10px] mt-0.5">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
