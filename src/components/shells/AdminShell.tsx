'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useClerk, useUser } from '@clerk/nextjs';
import { useUserStore } from '@/store/useUserStore';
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
import { Typography } from '@/components/ui/Typography';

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
  const { signOut } = useClerk();
  const { user: clerkUser } = useUser();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Pull real admin name & role from Zustand store (synced from DB on sign-in)
  const storeUser = useUserStore((state) => state.user);
  const adminName =
    storeUser?.name ||
    clerkUser?.fullName ||
    `${clerkUser?.firstName || ''} ${clerkUser?.lastName || ''}`.trim() ||
    'Admin';
  const adminRole =
    storeUser?.role
      ? storeUser.role.charAt(0).toUpperCase() + storeUser.role.slice(1)
      : 'Admin';
  const adminEmail =
    storeUser?.email ||
    clerkUser?.primaryEmailAddress?.emailAddress ||
    '';

  const handleSignOut = async () => {
    await signOut({ redirectUrl: '/login' });
  };

  const navItems = [
    { label: 'Dashboard', href: '/dashboard/admin', icon: LayoutDashboard },
    { label: 'Bookings', href: '/dashboard/admin/bookings', icon: CalendarCheck },
    { label: 'Students', href: '/dashboard/admin/students', icon: Users },
    { label: 'Payments', href: '/dashboard/admin/payments', icon: CreditCard },
    { label: 'Meal Settings', href: '/dashboard/admin/meal-settings', icon: ChefHat },
    { label: 'Mess Staff', href: '/dashboard/admin/staff', icon: UserCheck },
    { label: 'Token Attempts', href: '/dashboard/admin/token-attempts', icon: QrCode },
    { label: 'Reports', href: '/dashboard/admin/reports', icon: BarChart3 },
    { label: 'Settings', href: '/dashboard/admin/settings', icon: SettingsIcon },
  ];

  const SidebarContent = ({ onLinkClick }: { onLinkClick?: () => void }) => (
    <>
      {/* Brand */}
      <div className={cn(
        'flex items-center gap-3 px-4 py-4 border-b border-slate-800',
        sidebarCollapsed && 'lg:justify-center lg:px-2'
      )}>
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shrink-0 shadow-xs">
          <Utensils className="w-4 h-4 text-white" />
        </div>
        {!sidebarCollapsed && (
          <div className="min-w-0">
            <Typography variant="h6" color="inverse" className="font-bold tracking-tight truncate">
              MessPass
            </Typography>
            <Typography variant="caption" color="subtle" className="truncate block">
              Admin Console
            </Typography>
          </div>
        )}
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-2.5 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== '/dashboard/admin' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onLinkClick}
              title={sidebarCollapsed ? item.label : undefined}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold transition-colors',
                sidebarCollapsed && 'lg:justify-center lg:px-2',
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/80'
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className={cn(
        'flex items-center justify-between gap-2 px-3 py-3 border-t border-slate-800 bg-slate-950/40',
        sidebarCollapsed && 'lg:justify-center lg:flex-col'
      )}>
        <div className="flex items-center gap-2.5 min-w-0">
          <Avatar name={adminName} size="sm" status="active" />
          {!sidebarCollapsed && (
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-100 truncate">{adminName}</p>
              <p className="text-[11px] text-slate-400 truncate">{adminRole}</p>
            </div>
          )}
        </div>
        {!sidebarCollapsed && (
          <button
            onClick={handleSignOut}
            title="Sign Out"
            className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        )}
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex text-slate-900 font-sans">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex flex-col bg-slate-900 border-r border-slate-800 sticky top-0 h-screen z-30 transition-all duration-150',
          sidebarCollapsed ? 'w-16' : 'w-56'
        )}
      >
        <SidebarContent />
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="absolute -right-3 top-14 w-6 h-6 bg-slate-800 border border-slate-700 text-slate-300 hover:text-white rounded-full flex items-center justify-center shadow-xs cursor-pointer"
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <ChevronLeft className={cn('w-3.5 h-3.5 transition-transform duration-150', sidebarCollapsed && 'rotate-180')} />
        </button>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-60 bg-slate-900 h-full shadow-lg flex flex-col z-10">
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-3.5 right-3 text-slate-400 hover:text-white p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent onLinkClick={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 sm:px-6 h-14 flex items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <Typography variant="h5" color="primary" className="truncate">
                {title}
              </Typography>
              {subtitle && (
                <Typography variant="caption" color="muted" className="hidden sm:block truncate">
                  {subtitle}
                </Typography>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {action && <div className="hidden sm:block">{action}</div>}
            <button className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer" aria-label="Notifications">
              <Bell className="w-4 h-4" />
            </button>
            <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-slate-200">
              <Avatar name={adminName} size="sm" status="active" />
              <div className="min-w-0">
                <Typography variant="caption" color="secondary" className="font-semibold truncate block">
                  {adminName}
                </Typography>
                {adminEmail && (
                  <Typography variant="caption" color="muted" className="truncate block text-[10px]">
                    {adminEmail}
                  </Typography>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {title && (
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <Typography variant="h2" color="primary">
                  {title}
                </Typography>
                {subtitle && (
                  <Typography variant="body-small" color="muted" className="mt-0.5">
                    {subtitle}
                  </Typography>
                )}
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
