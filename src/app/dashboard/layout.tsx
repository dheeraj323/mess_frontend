'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useUser, useAuth } from '@clerk/nextjs';
import { useUserStore, UserProfile, UserRole } from '@/store/useUserStore';
import { DashboardSkeleton } from '@/components/ui/DashboardSkeleton';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const pathname = usePathname();
    const { isLoaded, isSignedIn, user } = useUser();
    const { sessionId, getToken } = useAuth();

    // Zustand global state & actions
    const isSynced = useUserStore((state) => state.isSynced);
    const syncUserWithBackend = useUserStore((state) => state.syncUserWithBackend);
    const setIsSynced = useUserStore((state) => state.setIsSynced);

    const [isRedirecting, setIsRedirecting] = useState(false);
    const hasSyncedRef = useRef(false);

    useEffect(() => {
        async function syncAndRoute() {
            if (isLoaded && isSignedIn && user && !hasSyncedRef.current) {
                hasSyncedRef.current = true;

                try {
                    const token = await getToken();

                    const payload: UserProfile = {
                        auth_user_id: user.id,
                        sessionId: sessionId || '',
                        sessionToken: token || '',
                        unsafeMetadata: (user.unsafeMetadata as Record<string, unknown>) || {},
                        name: user.fullName || `${user.firstName || ''} ${user.lastName || ''}`.trim(),
                        email: user.primaryEmailAddress?.emailAddress || '',
                        rollNumber: (user.unsafeMetadata?.rollNumber as string) || '',
                        hostel: (user.unsafeMetadata?.hostel as string) || '',
                        roomNumber: (user.unsafeMetadata?.roomNumber as string) || '',
                        // Try multiple sources for phoneNumber: unsafeMetadata (set at sign-up),
                        // then Clerk's primary phone, then externalAccounts phone
                        phoneNumber:
                            (user.unsafeMetadata?.phoneNumber as string) ||
                            user.primaryPhoneNumber?.phoneNumber ||
                            (user.externalAccounts?.[0]?.publicMetadata?.phoneNumber as string) ||
                            '',
                        role: (user.unsafeMetadata?.role as UserRole) || undefined,
                        // imageUrl: user.imageUrl || '',
                        createdAt: user.createdAt ? new Date(user.createdAt).getTime() : undefined,
                        updatedAt: user.updatedAt ? new Date(user.updatedAt).getTime() : undefined,
                    };
                    // Sync with backend and receive verified role & dashboardUrl
                    const { role: assignedRole, dashboardUrl: targetDashboardUrl } = await syncUserWithBackend(payload);

                    // Check conditional routing based on backend response
                    const isRootDashboard = pathname === '/dashboard' || pathname === '/dashboard/';
                    const isAccessingAuthorizedPath = pathname.startsWith(`/dashboard/${assignedRole}`);

                    if (isRootDashboard || !isAccessingAuthorizedPath) {
                        setIsRedirecting(true);
                        router.replace(targetDashboardUrl);
                        setTimeout(() => {
                            setIsRedirecting(false);
                        }, 300);
                    }
                } catch (err) {
                    console.warn('[DashboardLayout] Offline fallback during conditional routing sync:', err);
                    setIsSynced(true);
                }
            } else if (isLoaded && !isSignedIn) {
                setIsSynced(true);
            }
        }

        syncAndRoute();
    }, [isLoaded, isSignedIn, user, sessionId, getToken, syncUserWithBackend, setIsSynced, router, pathname]);

    if (!isLoaded || !isSynced || isRedirecting) {
        return <DashboardSkeleton />;
    }

    return <>{children}</>;
}
