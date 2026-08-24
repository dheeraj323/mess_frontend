'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Home, Utensils, QrCode, History, User, ArrowLeft, Wallet } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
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
    { label: 'Home', href: '/student/dashboard', icon: Home },
    { label: 'Book', href: '/student/book', icon: Utensils },
    { label: 'QR Pass', href: '/student/qr', icon: QrCode },
    { label: 'History', href: '/student/history', icon: History },
    { label: 'Profile', href: '/student/profile', icon: User },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          {/* Left: Brand / Back */}
          <div className="flex items-center gap-3">
            {showBack ? (
              <button
                onClick={onBack || (() => window.history.back())}
                className="p-1.5 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="Go back"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            ) : (
              <div className="w-8 h-8 bg-blue-600 text-white rounded-lg flex items-center justify-center shrink-0">
                <Utensils className="w-4 h-4" />
              </div>
            )}
            <span className="text-sm font-semibold text-gray-900">
              {title || 'MessPass'}
            </span>
          </div>

          {/* Center: Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== '/student/dashboard' && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Wallet + Avatar */}
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/student/profile"
              className="hidden sm:flex items-center gap-1.5 text-sm font-semibold text-gray-700 hover:text-gray-900 transition-colors"
            >
              <Wallet className="w-4 h-4 text-gray-400" />
              ₹{currentStudent.balance}
            </Link>
            <Link href="/student/profile">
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
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-8">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 z-40 w-full bg-white border-t border-gray-200 safe-area-pb">
        <div className="flex items-center justify-around px-2 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== '/student/dashboard' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex flex-col items-center justify-center py-1 px-3 min-w-[52px] rounded-lg transition-colors',
                  isActive ? 'text-blue-600' : 'text-gray-400 hover:text-gray-700'
                )}
              >
                <Icon className={cn('w-5 h-5', isActive && 'stroke-[2.25]')} />
                <span className={cn('text-[10px] mt-1', isActive && 'font-semibold')}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
