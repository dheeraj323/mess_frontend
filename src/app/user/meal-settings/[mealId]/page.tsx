'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { StudentShell } from '@/components/shells/StudentShell';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Toast } from '@/components/ui/Toast';
import {
  getMealSettingById,
  MealSetting,
  parseMealItems,
  formatDisplayDateTime,
  formatTimeDisplay,
  getMealDateFormatted,
} from '@/lib/mealService';
import { todayMeals } from '@/data/mockData';
import {
  Utensils,
  Clock,
  Calendar,
  CheckCircle2,
  ArrowLeft,
  ShieldCheck,
  MapPin,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';

export default function MealSettingDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const mealId = (params?.mealId as string) || '2';

  const [meal, setMeal] = useState<MealSetting | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; title: string; message: string } | null>(null);

  useEffect(() => {
    async function loadMealDetails() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await getMealSettingById(mealId);
        if (data) {
          setMeal(data);
        } else {
          throw new Error('Meal details not found.');
        }
      } catch (err: any) {
        console.warn(`[MealDetailsPage] Backend fetch failed for #${mealId}:`, err);
        // Fallback to mock data matching mealId if backend unreachable
        const fallbackMeal = todayMeals.find((m) => String(m.id) === String(mealId) || m.type.toLowerCase() === 'breakfast');
        if (fallbackMeal) {
          setMeal({
            meal_id: fallbackMeal.id,
            meal_type: fallbackMeal.type.toLowerCase(),
            price: fallbackMeal.price,
            meal_items: fallbackMeal.menuItems,
            booking_start_at: `${fallbackMeal.date} 06:00:00`,
            booking_end_at: `${fallbackMeal.date} 09:00:00`,
            meal_start_at: `${fallbackMeal.date} 07:00:00`,
            meal_end_at: `${fallbackMeal.date} 09:00:00`,
          });
        } else {
          setError(err.message || 'Unable to load meal details.');
        }
      } finally {
        setIsLoading(false);
      }
    }
    loadMealDetails();
  }, [mealId]);

  const handleBookMeal = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setToast({
        type: 'success',
        title: 'Proceeding to Payment',
        message: 'Redirecting to pass issuance and checkout...',
      });
      const mealType = meal?.meal_type || meal?.mealType || 'Breakfast';
      const mealDate = meal ? getMealDateFormatted(meal) : new Date().toISOString().split('T')[0];
      router.push(`/dashboard/student/payment?meal=${mealType}&date=${mealDate}&mealId=${mealId}`);
    }, 600);
  };

  if (isLoading) {
    return (
      <StudentShell title="Meal Details" showBack>
        <div className="max-w-xl mx-auto space-y-4">
          <Card className="p-6">
            <div className="animate-pulse space-y-4">
              <div className="h-6 bg-slate-200 rounded w-1/3" />
              <div className="h-4 bg-slate-200 rounded w-1/2" />
              <div className="h-24 bg-slate-100 rounded-xl" />
              <div className="h-10 bg-slate-200 rounded-lg" />
            </div>
          </Card>
        </div>
      </StudentShell>
    );
  }

  if (error || !meal) {
    return (
      <StudentShell title="Meal Details" showBack>
        <div className="max-w-xl mx-auto space-y-4">
          <Card className="p-6 text-center space-y-3 border-red-200 bg-red-50/30">
            <AlertTriangle className="w-8 h-8 text-red-500 mx-auto" />
            <h3 className="text-base font-bold text-slate-900">Meal Details Unavailable</h3>
            <p className="text-xs text-slate-600">{error || 'Could not load details for this meal.'}</p>
            <Link href="/dashboard/student">
              <Button size="sm" variant="outline" leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Return to Dashboard
              </Button>
            </Link>
          </Card>
        </div>
      </StudentShell>
    );
  }

  const mealType = String(meal.meal_type || meal.mealType || 'Meal').toUpperCase();
  const price = typeof meal.price === 'number' ? meal.price.toFixed(2) : parseFloat(String(meal.price || 0)).toFixed(2);
  const items = parseMealItems(meal.meal_items ?? meal.mealItems);
  const bookingStart = meal.booking_start_at || meal.bookingStartAt;
  const bookingEnd = meal.booking_end_at || meal.bookingEndAt;
  const mealStart = meal.meal_start_at || meal.mealStartAt;
  const mealEnd = meal.meal_end_at || meal.mealEndAt;

  return (
    <StudentShell title={`${mealType} Booking`} showBack>
      {toast && <Toast type={toast.type} title={toast.title} message={toast.message} onClose={() => setToast(null)} />}

      <div className="max-w-xl mx-auto space-y-4 pb-8">
        <Card className="overflow-hidden border-t-4 border-t-blue-600 shadow-md p-0">
          {/* Header */}
          <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400 block">Meal Setting #{mealId}</span>
              <h2 className="text-xl font-black capitalize tracking-tight text-white">{mealType}</h2>
            </div>
            <div className="text-right">
              <div className="text-2xl font-black text-emerald-400">₹{price}</div>
              <span className="text-[10px] text-slate-400 font-medium">Per Dining Pass</span>
            </div>
          </div>

          <CardContent className="p-5 space-y-5">
            {/* Serving Window */}
            <div className="p-3.5 bg-blue-50/70 border border-blue-200/80 rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <Clock className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Serving Time: {formatTimeDisplay(mealStart)} – {formatTimeDisplay(mealEnd)}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Booking Window: {formatDisplayDateTime(bookingStart)} to {formatDisplayDateTime(bookingEnd)}</span>
              </div>

            </div>

            {/* Menu Items */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                Included Items ({items.length})
              </span>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                {items.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {items.map((item, index) => (
                      <div key={index} className="flex items-center gap-2 text-xs text-slate-800 font-semibold">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No menu items listed.</p>
                )}
              </div>
            </div>

            {/* Guarantees */}
            <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-3 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Digital pass token generated instantly upon payment confirmation.</span>
            </div>
          </CardContent>

          <CardFooter className="bg-slate-50 p-4 border-t border-slate-200 flex flex-col gap-2">
            <Button
              fullWidth
              variant="primary"
              size="lg"
              disabled={isSubmitting}
              onClick={handleBookMeal}
              rightIcon={<ArrowRight className="w-4 h-4" />}
              className="bg-blue-600 hover:bg-blue-700 font-bold"
            >
              {isSubmitting ? 'Processing...' : `Book Meal (₹${price})`}
            </Button>
            <Link href="/dashboard/student" className="w-full">
              <Button fullWidth variant="outline" size="md" leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Back to Dashboard
              </Button>
            </Link>
          </CardFooter>
        </Card>
      </div>
    </StudentShell>
  );
}
