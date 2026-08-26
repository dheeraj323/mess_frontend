import { MealRecord, DbMealType } from '@/types';

// ─────────────────────────────────────────────────────────
//  Fixed mock data used while the backend API is not ready.
//  Each API function has the real fetch() call commented out.
// ─────────────────────────────────────────────────────────

const FIXED_MEALS: MealRecord[] = [
  {
    meal_id: 101,
    meal_type: 'breakfast',
    meal_date: '2026-08-26',
    price: 45.0,
    meal_items: ['Masala Dosa', 'Steamed Idli (2 pcs)', 'Sambar', 'Coconut Chutney', 'Filter Coffee'],
    booking_start_at: '2026-08-25 18:00:00',
    booking_end_at: '2026-08-26 06:30:00',
    meal_start_at: '2026-08-26 07:30:00',
    meal_end_at: '2026-08-26 09:30:00',
    created_at: '2026-08-25 10:00:00',
    updated_at: '2026-08-25 10:00:00',
  },
  {
    meal_id: 102,
    meal_type: 'lunch',
    meal_date: '2026-08-26',
    price: 75.0,
    meal_items: ['Paneer Butter Masala', 'Yellow Dal Tadka', 'Jeera Rice', 'Butter Chapati (4 pcs)', 'Green Salad', 'Gulab Jamun'],
    booking_start_at: '2026-08-25 20:00:00',
    booking_end_at: '2026-08-26 11:00:00',
    meal_start_at: '2026-08-26 12:30:00',
    meal_end_at: '2026-08-26 14:30:00',
    created_at: '2026-08-25 10:00:00',
    updated_at: '2026-08-25 10:00:00',
  },
  {
    meal_id: 103,
    meal_type: 'snacks',
    meal_date: '2026-08-26',
    price: 30.0,
    meal_items: ['Crispy Samosa (2 pcs)', 'Mint Chutney', 'Tamarind Chutney', 'Hot Ginger Tea'],
    booking_start_at: '2026-08-26 08:00:00',
    booking_end_at: '2026-08-26 16:00:00',
    meal_start_at: '2026-08-26 17:00:00',
    meal_end_at: '2026-08-26 18:30:00',
    created_at: '2026-08-25 10:00:00',
    updated_at: '2026-08-25 10:00:00',
  },
  {
    meal_id: 104,
    meal_type: 'dinner',
    meal_date: '2026-08-26',
    price: 70.0,
    meal_items: ['Kadai Paneer', 'Mix Veg Sukhi', 'Phulka (4 pcs)', 'Veg Dum Rice', 'Warm Moong Dal Halwa'],
    booking_start_at: '2026-08-26 10:00:00',
    booking_end_at: '2026-08-26 18:00:00',
    meal_start_at: '2026-08-26 19:30:00',
    meal_end_at: '2026-08-26 21:30:00',
    created_at: '2026-08-25 10:00:00',
    updated_at: '2026-08-25 10:00:00',
  },
  {
    meal_id: 105,
    meal_type: 'breakfast',
    meal_date: '2026-08-27',
    price: 45.0,
    meal_items: ['Aloo Paratha (2 pcs)', 'Curd', 'Pickle', 'Masala Tea'],
    booking_start_at: '2026-08-26 18:00:00',
    booking_end_at: '2026-08-27 06:30:00',
    meal_start_at: '2026-08-27 07:30:00',
    meal_end_at: '2026-08-27 09:30:00',
    created_at: '2026-08-26 09:00:00',
    updated_at: '2026-08-26 09:00:00',
  },
  {
    meal_id: 106,
    meal_type: 'lunch',
    meal_date: '2026-08-27',
    price: 80.0,
    meal_items: ['Special Chole Bhature', 'Veg Pulao', 'Bundi Raita', 'Sweet Lassi'],
    booking_start_at: '2026-08-26 20:00:00',
    booking_end_at: '2026-08-27 11:00:00',
    meal_start_at: '2026-08-27 12:30:00',
    meal_end_at: '2026-08-27 14:30:00',
    created_at: '2026-08-26 09:00:00',
    updated_at: '2026-08-26 09:00:00',
  },
];

/** Simulate network delay */
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ─────────────────────────────────────────────────────────
//  Fetch all meals
// ─────────────────────────────────────────────────────────
export async function fetchMeals(): Promise<MealRecord[]> {
  // TODO: Uncomment when backend is ready
  // const res = await fetch('/api/admin/meals');
  // if (!res.ok) throw new Error('Failed to fetch meals');
  // return res.json();

  await delay(400);
  return structuredClone(FIXED_MEALS);
}

// ─────────────────────────────────────────────────────────
//  Create a new meal
// ─────────────────────────────────────────────────────────
export interface CreateMealPayload {
  meal_type: DbMealType;
  meal_date: string;
  price: number;
  meal_items: string[] | Record<string, any> | null;
  booking_start_at: string;
  booking_end_at: string;
  meal_start_at: string;
  meal_end_at: string;
}

export async function createMeal(payload: CreateMealPayload): Promise<MealRecord> {
  // TODO: Uncomment when backend is ready
  // const res = await fetch('/api/admin/meals', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(payload),
  // });
  // if (!res.ok) throw new Error('Failed to create meal');
  // return res.json();

  await delay(600);
  const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
  return {
    ...payload,
    meal_id: Date.now(),
    created_at: now,
    updated_at: now,
  };
}

// ─────────────────────────────────────────────────────────
//  Update an existing meal
// ─────────────────────────────────────────────────────────
export async function updateMeal(
  mealId: number,
  payload: Partial<CreateMealPayload>
): Promise<MealRecord> {
  // TODO: Uncomment when backend is ready
  // const res = await fetch(`/api/admin/meals/${mealId}`, {
  //   method: 'PATCH',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(payload),
  // });
  // if (!res.ok) throw new Error('Failed to update meal');
  // return res.json();

  await delay(500);
  const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
  return {
    meal_id: mealId,
    meal_type: payload.meal_type ?? 'breakfast',
    meal_date: payload.meal_date ?? '',
    price: payload.price ?? 0,
    meal_items: payload.meal_items ?? null,
    booking_start_at: payload.booking_start_at ?? '',
    booking_end_at: payload.booking_end_at ?? '',
    meal_start_at: payload.meal_start_at ?? '',
    meal_end_at: payload.meal_end_at ?? '',
    updated_at: now,
  };
}

// ─────────────────────────────────────────────────────────
//  Delete a meal
// ─────────────────────────────────────────────────────────
export async function deleteMeal(mealId: number): Promise<void> {
  // TODO: Uncomment when backend is ready
  // const res = await fetch(`/api/admin/meals/${mealId}`, {
  //   method: 'DELETE',
  // });
  // if (!res.ok) throw new Error('Failed to delete meal');

  await delay(400);
}
