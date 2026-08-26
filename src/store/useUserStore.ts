import { create } from 'zustand';

export type UserRole = 'admin' | 'staff' | 'student';

export interface UserProfile {
  auth_user_id: string;
  sessionId: string;
  sessionToken: string;
  name: string;
  email: string;
  rollNumber: string;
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
    try {
      const baseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/$/, '');
      console.log("baseurl is ",baseUrl)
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
        console.error('[Zustand UserStore] Failed sync:', errorMsg);
        set({ error: errorMsg, isLoading: false, isSynced: true });
        return { success: false, role: 'student', dashboardUrl: '/dashboard/student' };
      }

      const result = await response.json();
      console.log('[Zustand UserStore] Response from backend:', result);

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
          : 'student';

      const rawDashboardUrl = result?.dashboardUrl || result?.data?.dashboardUrl || result?.dashboard_url;
      const targetDashboardUrl: string =
        rawDashboardUrl ||
        (assignedRole === 'admin'
          ? '/dashboard/admin'
          : assignedRole === 'staff'
          ? '/dashboard/staff/scanner'
          : '/dashboard/student');

      set({
        user: { ...payload, role: assignedRole },
        role: assignedRole,
        dashboardUrl: targetDashboardUrl,
        isSynced: true,
        isLoading: false,
        error: null,
      });

      return { success: true, role: assignedRole, dashboardUrl: targetDashboardUrl };
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown sync error';
      console.error('[Zustand UserStore] Sync exception:', errorMsg);
      set({ error: errorMsg, isLoading: false, isSynced: true });
      return { success: false, role: 'student', dashboardUrl: '/dashboard/student' };
    }
  },

  reset: () => set({ user: null, role: null, dashboardUrl: null, isSynced: false, isLoading: false, error: null }),
}));
