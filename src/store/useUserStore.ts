import { create } from 'zustand';

export type UserRole = 'admin' | 'staff' | 'student';

export interface UserProfile {
  auth_user_id: string;
  user_id?: string | number;
  userId?: string | number;
  id?: string | number;
  sessionId: string;
  sessionToken: string;
  name: string;
  email: string;
  rollNumber: string;
  hostel?: string;
  roomNumber: string;
  phoneNumber: string;
  // imageUrl: string;
  role?: UserRole;
  unsafeMetadata: Record<string, unknown>;
  createdAt?: number;
  updatedAt?: number;
}

interface UserState {
  user: UserProfile | null;
  role: UserRole | null;
  dashboardUrl: string | null;
  isSynced: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  setUser: (user: UserProfile | null) => void;
  setRole: (role: UserRole | null) => void;
  setIsSynced: (isSynced: boolean) => void;
  setIsLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  syncUserWithBackend: (payload: UserProfile) => Promise<{ success: boolean; role: UserRole; dashboardUrl: string }>;
  reset: () => void;
}

export const useUserStore = create<UserState>((set) => ({
  user: null,
  role: null,
  dashboardUrl: null,
  isSynced: false,
  isLoading: true,
  error: null,

  setUser: (user) => set({ user }),
  setRole: (role) => set({ role }),
  setIsSynced: (isSynced) => set({ isSynced }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),

  syncUserWithBackend: async (payload: UserProfile) => {
    set({ isLoading: true, error: null });

    const metadataRole = (payload.role || payload.unsafeMetadata?.role) as string | undefined;
    const normalizedFallbackRole = typeof metadataRole === 'string' ? metadataRole.trim().toLowerCase() : '';
    const fallbackRole: UserRole =
      normalizedFallbackRole === 'admin'
        ? 'admin'
        : normalizedFallbackRole === 'staff'
          ? 'staff'
          : 'student';

    const fallbackDashboardUrl =
      fallbackRole === 'admin'
        ? '/dashboard/admin'
        : fallbackRole === 'staff'
          ? '/dashboard/staff/scanner'
          : '/dashboard/student';

    try {
      const baseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/$/, '');
      console.log("baseurl is ", baseUrl);
      const response = await fetch(`${baseUrl}/users/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(payload.sessionToken ? { Authorization: `Bearer ${payload.sessionToken}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorMsg = `Server error: ${response.status} ${response.statusText}`;
        console.warn('[Zustand UserStore] Sync notice (server response not ok):', errorMsg);
        set({
          user: { ...payload, role: fallbackRole },
          role: fallbackRole,
          dashboardUrl: fallbackDashboardUrl,
          error: errorMsg,
          isLoading: false,
          isSynced: true,
        });
        return { success: false, role: fallbackRole, dashboardUrl: fallbackDashboardUrl };
      }

      const result = await response.json();

      if (result?.status && Number(result.status) >= 400) {
        const errorMsg = result?.message || `Server error: ${result.status}`;
        console.warn('[Zustand UserStore] Sync notice (error payload):', errorMsg);
        set({
          user: { ...payload, role: fallbackRole },
          role: fallbackRole,
          dashboardUrl: fallbackDashboardUrl,
          error: errorMsg,
          isLoading: false,
          isSynced: true,
        });
        return { success: false, role: fallbackRole, dashboardUrl: fallbackDashboardUrl };
      }

      const rawRole =
        result?.role ||
        result?.data?.role ||
        result?.user?.role ||
        result?.data?.user?.role ||
        result?.user_role ||
        result?.data?.user_role;

      const normalizedRole = typeof rawRole === 'string' ? rawRole.trim().toLowerCase() : '';
      const assignedRole: UserRole =
        normalizedRole === 'admin'
          ? 'admin'
          : normalizedRole === 'staff'
            ? 'staff'
            : normalizedRole === 'student'
              ? 'student'
              : fallbackRole;

      const rawDashboardUrl = result?.dashboardUrl || result?.data?.dashboardUrl || result?.dashboard_url;
      const targetDashboardUrl: string =
        rawDashboardUrl ||
        (assignedRole === 'admin'
          ? '/dashboard/admin'
          : assignedRole === 'staff'
            ? '/dashboard/staff/scanner'
            : '/dashboard/student');

      const dbUser = result?.data || result?.user || result?.data?.user || {};
      const rawUserId =
        result?.user_id ||
        result?.userId ||
        result?.id ||
        dbUser?.user_id ||
        dbUser?.userId ||
        dbUser?.id;

      const mergedUser: UserProfile = {
        ...payload,
        name: dbUser?.name || payload.name,
        email: dbUser?.email || payload.email,
        rollNumber: dbUser?.rollNumber || dbUser?.roll_number || payload.rollNumber,
        hostel: dbUser?.hostel || payload.hostel,
        roomNumber: dbUser?.room || dbUser?.roomNumber || dbUser?.room_number || payload.roomNumber,
        phoneNumber:
          (dbUser?.phoneNumber && !String(dbUser.phoneNumber).startsWith('clerk_') ? dbUser.phoneNumber : '') ||
          payload.phoneNumber,
        ...(rawUserId ? { user_id: rawUserId, userId: rawUserId, id: rawUserId } : {}),
        role: assignedRole,
      };

      set({
        user: mergedUser,
        role: assignedRole,
        dashboardUrl: targetDashboardUrl,
        isSynced: true,
        isLoading: false,
        error: null,
      });

      return { success: true, role: assignedRole, dashboardUrl: targetDashboardUrl };
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown sync error';
      console.warn('[Zustand UserStore] Backend offline/unreachable:', errorMsg);
      set({
        user: { ...payload, role: fallbackRole },
        role: fallbackRole,
        dashboardUrl: fallbackDashboardUrl,
        error: errorMsg,
        isLoading: false,
        isSynced: true,
      });
      return { success: false, role: fallbackRole, dashboardUrl: fallbackDashboardUrl };
    }
  },

  reset: () => set({ user: null, role: null, dashboardUrl: null, isSynced: false, isLoading: false, error: null }),
}));
