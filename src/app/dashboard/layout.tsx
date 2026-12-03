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
    const storeUser = useUserStore((state) => state.user);
    const storeRole = useUserStore((state) => state.role);
    const isSynced = useUserStore((state) => state.isSynced);
    const syncUserWithBackend = useUserStore((state) => state.syncUserWithBackend);
    const setIsSynced = useUserStore((state) => state.setIsSynced);

    const [isRedirecting, setIsRedirecting] = useState(false);
    const hasSyncedRef = useRef(false);

    useEffect(() => {
        async function syncAndRoute() {
            if (isLoaded && isSignedIn && user && !hasSyncedRef.current) {
                hasSyncedRef.current = true;

                // If store already synced this exact Clerk user with a backend userId, skip re-POSTing
                // and only validate role routing.
                const alreadySyncedForUser =
                    isSynced && storeUser?.auth_user_id === user.id && Boolean(storeUser?.userId || storeUser?.user_id);

                try {
                    let assignedRole: UserRole = storeRole || 'student';
                    let targetDashboardUrl =
                        assignedRole === 'admin'
                            ? '/dashboard/admin'
                            : assignedRole === 'staff'
                              ? '/dashboard/staff/scanner'
                              : '/dashboard/student';

                    if (!alreadySyncedForUser) {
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
                            phoneNumber:
                                (user.unsafeMetadata?.phoneNumber as string) ||
                                user.primaryPhoneNumber?.phoneNumber ||
                                (user.externalAccounts?.[0]?.publicMetadata?.phoneNumber as string) ||
                                '',
                            role: (user.unsafeMetadata?.role as UserRole) || undefined,
                            createdAt: user.createdAt ? new Date(user.createdAt).getTime() : undefined,
                            updatedAt: user.updatedAt ? new Date(user.updatedAt).getTime() : undefined,
                        };
                        const syncResult = await syncUserWithBackend(payload);
                        assignedRole = syncResult.role;
                        targetDashboardUrl = syncResult.dashboardUrl;
                    }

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
    }, [isLoaded, isSignedIn, user, sessionId, getToken, syncUserWithBackend, setIsSynced, router, pathname, isSynced, storeUser, storeRole]);

    if (!isLoaded || !isSynced || isRedirecting) {
        return <DashboardSkeleton />;
    }

    return <>{children}</>;
}
