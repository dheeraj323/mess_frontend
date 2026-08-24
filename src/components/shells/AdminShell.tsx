'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  CalendarCheck,
  Users,
  UserCheck,
  QrCode,
  BarChart3,
  Utensils,
  Bell,
  Menu,
  X,
  LogOut,
  CreditCard,
  ChefHat,
  Settings as SettingsIcon,
  ChevronLeft,
} from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';

export interface AdminShellProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export const AdminShell: React.FC<AdminShellProps> = ({
  children,
  title = 'Dashboard',
  subtitle,
  action,
}) => {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const navItems = [
    { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Bookings', href: '/admin/bookings', icon: CalendarCheck },
    { label: 'Students', href: '/admin/students', icon: Users },
    { label: 'Payments', href: '/admin/payments', icon: CreditCard },
    { label: 'Meals & Pricing', href: '/admin/meals', icon: ChefHat },
    { label: 'Mess Staff', href: '/admin/staff', icon: UserCheck },
    { label: 'Token Attempts', href: '/admin/token-attempts', icon: QrCode },
    { label: 'Reports', href: '/admin/reports', icon: BarChart3 },
    { label: 'Settings', href: '/admin/settings', icon: SettingsIcon },
  ];

  const SidebarContent = ({ onLinkClick }: { onLinkClick?: () => void }) => (
    <>
      {/* Brand */}
      <div className={cn(
        'flex items-center gap-3 px-4 py-5 border-b border-gray-800',
        sidebarCollapsed && 'lg:justify-center lg:px-3'
      )}>
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shrink-0">
          <Utensils className="w-4 h-4 text-white" />
        </div>
        {!sidebarCollapsed && (
          <div className="min-w-0">
            <p className="text-sm font-bold text-white tracking-tight truncate">MessPass</p>
            <p className="text-xs text-gray-400 truncate">Admin Console</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className={cn('flex-1 px-3 py-4 space-y-0.5 overflow-y-auto')}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== '/admin/dashboard' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onLinkClick}
              title={sidebarCollapsed ? item.label : undefined}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                sidebarCollapsed && 'lg:justify-center lg:px-2',
                isActive
                  ? 'bg-gray-700 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* User footer */}
      <div className={cn(
        'flex items-center justify-between gap-2 px-4 py-4 border-t border-gray-800',
        sidebarCollapsed && 'lg:justify-center lg:flex-col lg:px-3'
      )}>
        <div className="flex items-center gap-2.5 min-w-0">
          <Avatar name="Vikram Singh" size="sm" status="active" />
          {!sidebarCollapsed && (
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">Vikram Singh</p>
              <p className="text-[11px] text-gray-400">Administrator</p>
            </div>
          )}
        </div>
        {!sidebarCollapsed && (
          <Link
            href="/admin/login"
            title="Sign Out"
            className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-gray-800 rounded-lg transition-colors shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </Link>
        )}
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex text-gray-900">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex flex-col bg-gray-900 sticky top-0 h-screen z-30 transition-all duration-200',
          sidebarCollapsed ? 'w-16' : 'w-60'
        )}
      >
        <SidebarContent />
        {/* Collapse toggle */}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="absolute -right-3 top-16 w-6 h-6 bg-gray-800 border border-gray-700 text-gray-400 hover:text-white rounded-full flex items-center justify-center transition-colors"
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <ChevronLeft className={cn('w-3.5 h-3.5 transition-transform', sidebarCollapsed && 'rotate-180')} />
        </button>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-64 bg-gray-900 h-full shadow-xl flex flex-col z-10">
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent onLinkClick={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 bg-white border-b border-gray-200 px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base font-semibold text-gray-900 truncate">{title}</h1>
              {subtitle && <p className="text-xs text-gray-500 hidden sm:block truncate">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {action && <div className="hidden sm:block">{action}</div>}
            <button className="relative p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors" aria-label="Notifications">
              <Bell className="w-4.5 h-4.5 w-[18px] h-[18px]" />
              <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-emerald-500 rounded-full" />
            </button>
            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-gray-200">
              <Avatar name="Vikram Singh" size="sm" status="active" />
              <span className="text-sm font-medium text-gray-700 hidden md:block">Vikram</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {title && (
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900">{title}</h2>
                {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
              </div>
              {action && <div className="sm:hidden">{action}</div>}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
};
