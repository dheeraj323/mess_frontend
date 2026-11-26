export interface MealSetting {
  id?: string | number;
  meal_id?: string | number;
  mealId?: string | number;
  meal_type?: string;
  mealType?: string;
  price: number | string;
  meal_items?: string[] | string | any;
  mealItems?: string[] | string | any;
  booking_start_at?: string;
  bookingStartAt?: string;
  booking_end_at?: string;
  bookingEndAt?: string;
  meal_start_at?: string;
  mealStartAt?: string;
  meal_end_at?: string;
  mealEndAt?: string;
  meal_date?: string;
  mealDate?: string;
  created_at?: string;
  updated_at?: string;
}

export interface BookingInfo {
  mealBookingId?: string | number;
  meal_booking_id?: string | number;
  booking_id?: string | number;
  bookingId?: string | number;
  id?: string | number;
  bookingRef?: string;
  userId?: string | number;
  studentId?: string | number;
  studentName?: string;
  mealId?: string | number;
  meal_id?: string | number;
  mealType?: string;
  meal_type?: string;
  mealDate?: string;
  activeMealDate?: string;
  active_meal_date?: string;
  date?: string;
  status?: string;
  tokenStatus?: 'unused' | 'used' | 'expired' | string;
  token_status?: string;
  qrToken?: string;
  tokenHash?: string;
  tokenQr?: string;
  amountPaid?: number | string;
  bookedAt?: string;
  createdAt?: string;
  created_at?: string;
  paymentId?: string | number;
  paymentStatus?: string;
}

export interface BookingStatusResult {
  mealId: string | number;
  success: boolean;
  isBooked: boolean;
  booking: BookingInfo | null;
  error?: string | null;
}

const getApiUrl = (): string => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  return baseUrl.replace(/\/$/, '');
};

export function parseDateTime(dtStr?: string | Date): Date | null {
  if (!dtStr) return null;
  if (dtStr instanceof Date) return dtStr;
  try {
    const formatted = String(dtStr).trim().replace(' ', 'T');
    const d = new Date(formatted);
    return isNaN(d.getTime()) ? null : d;
  } catch {
    return null;
  }
}

export function formatTimeDisplay(dtStr?: string): string {
  if (!dtStr) return '--:--';
  const parsed = parseDateTime(dtStr);
  if (!parsed) return dtStr;
  return parsed.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatDisplayDateTime(dtStr?: string): string {
  if (!dtStr) return 'Not configured';
  const parsed = parseDateTime(dtStr);
  if (!parsed) return dtStr;
  return parsed.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function parseMealItems(rawItems: any): string[] {
  if (Array.isArray(rawItems)) {
    return rawItems.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof rawItems === 'string') {
    try {
      const parsed = JSON.parse(rawItems);
      if (Array.isArray(parsed)) return parsed.map((i) => String(i).trim()).filter(Boolean);
    } catch {
      return rawItems.split(',').map((i) => i.trim()).filter(Boolean);
    }
  }
  return [];
}

export function isMealActive(meal: MealSetting, now: Date = new Date()): boolean {
  const startStr = meal.booking_start_at || meal.bookingStartAt;
  const endStr = meal.booking_end_at || meal.bookingEndAt;
  if (!startStr || !endStr) return false;

  const startTime = parseDateTime(startStr);
  const endTime = parseDateTime(endStr);

  if (!startTime || !endTime) return false;
  return now >= startTime && now <= endTime;
}

export function getMealDateFormatted(meal: MealSetting): string {
  if (meal.meal_date) return meal.meal_date;
  if (meal.mealDate) return meal.mealDate;

  // Match backend payments.services.ts: activeMealDate uses mealStartAt first, then bookingStartAt
  const startStr = meal.meal_start_at || meal.mealStartAt || meal.booking_start_at || meal.bookingStartAt;
  if (startStr) {
    const trimmed = String(startStr).trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
      return trimmed.slice(0, 10);
    }
    const parsed = parseDateTime(trimmed);
    if (parsed) {
      const year = parsed.getFullYear();
      const month = String(parsed.getMonth() + 1).padStart(2, '0');
      const day = String(parsed.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
  }

  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Step 1: GET /user/meal-settings/
 * Retrieve all meal settings
 */
export async function getAllMealSettings(): Promise<MealSetting[]> {
  const url = `${getApiUrl()}/user/meal-settings/`;
  const response = await fetch(url, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch meal settings (HTTP ${response.status})`);
  }
  const data = await response.json();
  const list = Array.isArray(data)
    ? data
    : data?.data || data?.meal_settings || data?.settings || [];
  return Array.isArray(list) ? list : [];
}

/**
 * GET /user/meal-settings/{mealId}
 * Retrieve single meal setting details
 */
export async function getMealSettingById(mealId: string | number): Promise<MealSetting | null> {
  const url = `${getApiUrl()}/user/meal-settings/${mealId}`;
  const response = await fetch(url, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch meal details for #${mealId} (HTTP ${response.status})`);
  }

  const data = await response.json();
  return data?.data || data?.meal_setting || data;
}

/**
 * Step 3: GET /user/meal-bookings/status?userId={userId}&mealId={mealId}&mealDate={mealDate}
 * Check booking status for a single meal
 */
export async function checkMealBookingStatus(
  userId: string | number,
  mealId: string | number,
  mealDate: string
): Promise<BookingStatusResult> {
  const numericUserId = Number(userId);
  if (!userId || isNaN(numericUserId) || numericUserId <= 0) {
    return {
      mealId,
      success: false,
      isBooked: false,
      booking: null,
      error: 'Unable to identify student account. Please refresh or sign in again.',
    };
  }

  const params = new URLSearchParams({
    userId: String(numericUserId),
    mealId: String(mealId),
    mealDate: String(mealDate),
  });

  const url = `${getApiUrl()}/user/meal-bookings/status?${params.toString()}`;

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    const data = await response.json().catch(() => null);

    if (!response.ok || data?.success === false) {
      throw new Error(data?.message || `Server returned HTTP ${response.status}`);
    }

    return {
      mealId,
      success: data?.success ?? true,
      isBooked: Boolean(data?.isBooked),
      booking: data?.booking || null,
      error: null,
    };
  } catch (err: any) {
    return {
      mealId,
      success: false,
      isBooked: false,
      booking: null,
      error: err.message || 'Unable to determine booking status.',
    };
  }
}

/**
 * Step 3 Parallel execution:
 * Promise.all to query status for all active meals simultaneously
 */
export async function fetchAllActiveMealStatuses(
  userId: string | number,
  activeMeals: MealSetting[]
): Promise<Record<string | number, BookingStatusResult>> {
  const promises = activeMeals.map((meal) => {
    const id = meal.meal_id ?? meal.mealId ?? meal.id ?? 0;
    const mealDate = getMealDateFormatted(meal);
    return checkMealBookingStatus(userId, id, mealDate);
  });

  const results = await Promise.all(promises);
  const statusMap: Record<string | number, BookingStatusResult> = {};

  results.forEach((res) => {
    statusMap[res.mealId] = res;
  });

  return statusMap;
}

/**
 * Fetch detailed booking information by booking ID
 */
export async function getBookingDetails(bookingId: string | number): Promise<BookingInfo | null> {
  const url = `${getApiUrl()}/user/meal-bookings/${bookingId}`;
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (response.ok) {
      const data = await response.json();
      return data?.booking || data?.data || data;
    }
  } catch (err) {
    console.warn(`[mealService] Failed to fetch booking details for #${bookingId}:`, err);
  }
  return null;
}
