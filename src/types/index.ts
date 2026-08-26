export type MealType = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
export type DbMealType = 'breakfast' | 'lunch' | 'snacks' | 'dinner';
export type DerivedMealStatus = 'Upcoming' | 'Booking Open' | 'Booking Closed' | 'Meal In Progress' | 'Completed';
export type BookingStatus = 'Booked' | 'Consumed' | 'Cancelled' | 'Expired';
export type QRTokenStatus = 'Active' | 'Used' | 'Expired';
export type TokenAttemptStatus = 'Success' | 'Expired' | 'AlreadyUsed' | 'Invalid';
export type PaymentStatus = 'Completed' | 'Pending' | 'Failed';
export type PaymentMethod = 'UPI' | 'Credit Card' | 'Debit Card' | 'Net Banking';
export type UserRole = 'student' | 'staff' | 'admin';

export interface MealRecord {
  meal_id: number;
  meal_type: DbMealType;
  meal_date: string;
  price: number;
  meal_items: string[] | Record<string, any> | null;
  booking_start_at: string;
  booking_end_at: string;
  meal_start_at: string;
  meal_end_at: string;
  created_at?: string;
  updated_at?: string;
}

export interface Student {
  id: string;
  rollNumber: string;
  name: string;
  email: string;
  phone: string;
  hostel: string;
  roomNumber: string;
  mealPlan: string;
  qrCode: string;
  avatarUrl: string;
  status: 'Active' | 'Suspended' | 'Graduated';
  joinedDate: string;
}

export interface Staff {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  role: 'Mess Staff' | 'Mess Supervisor' | 'Admin';
  messHall: string;
  status: 'Active' | 'Inactive';
  avatarUrl: string;
  phone: string;
}

export interface Meal {
  id: string;
  type: MealType;
  title: string;
  description: string;
  menuItems: string[];
  startTime: string;
  endTime: string;
  price: number;
  date: string;
  isSpecial?: boolean;
}

export interface Booking {
  id: string;
  bookingRef: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  hostel: string;
  mealId: string;
  mealType: MealType;
  date: string;
  status: BookingStatus;
  qrToken: string;
  amountPaid: number;
  bookedAt: string;
  consumedAt?: string;
}

export interface Payment {
  id: string;
  transactionId: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  amount: number;
  paymentMethod: PaymentMethod;
  timestamp: string;
  status: PaymentStatus;
  purpose: 'Meal Booking' | 'Subscription Plan';
}

export interface QRToken {
  id: string;
  bookingId: string;
  tokenCode: string;
  studentId: string;
  studentName: string;
  mealType: MealType;
  date: string;
  issuedAt: string;
  expiresAt: string;
  status: QRTokenStatus;
}

export interface TokenAttempt {
  id: string;
  tokenCode: string;
  scannedByStaffId: string;
  scannedByStaffName: string;
  scannedAt: string;
  status: TokenAttemptStatus;
  studentName: string;
  rollNumber: string;
  hostel: string;
  mealType: MealType;
  message: string;
}

export interface Report {
  id: string;
  title: string;
  period: 'Daily' | 'Weekly' | 'Monthly';
  dateRange: string;
  totalMealsBooked: number;
  totalMealsServed: number;
  totalRevenue: number;
  cancellationRate: number;
  peakHours: string;
  wastageEstimateKg: number;
  topMeals: { name: string; count: number }[];
}
