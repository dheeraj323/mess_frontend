'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { AdminShell } from '@/components/shells/AdminShell';
import { Typography } from '@/components/ui/Typography';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Toast } from '@/components/ui/Toast';
import {
  Utensils,
  Plus,
  Edit2,
  Clock,
  Calendar,
  DollarSign,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  X,
  ChefHat,
  Sparkles,
  Layers,
  ArrowRight,
  ShieldCheck,
  Zap,
  Info,
  Trash2,
} from 'lucide-react';

export type MealType = 'breakfast' | 'lunch' | 'snacks' | 'dinner';

export interface MealSetting {
  id?: string | number;
  meal_id?: string | number;
  mealId?: string | number;
  meal_type?: MealType;
  mealType?: MealType;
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
  created_at?: string;
  updated_at?: string;
}

interface MealFormState {
  meal_type: MealType;
  price: string;
  itemsList: string[];
  itemInput: string;
  booking_start_at: string;
  booking_end_at: string;
  meal_start_at: string;
  meal_end_at: string;
}

const DEFAULT_FORM_STATE: MealFormState = {
  meal_type: 'breakfast',
  price: '50.00',
  itemsList: [],
  itemInput: '',
  booking_start_at: '',
  booking_end_at: '',
  meal_start_at: '',
  meal_end_at: '',
};

// Helper: Convert ISO or DB datetime string to HTML datetime-local input string (YYYY-MM-DDTHH:mm)
function toDatetimeLocal(datetimeStr?: string): string {
  if (!datetimeStr) return '';
  try {
    const formattedStr = String(datetimeStr).trim().replace(' ', 'T');
    const date = new Date(formattedStr);
    if (isNaN(date.getTime())) return formattedStr.slice(0, 16);
    const pad = (n: number) => n.toString().padStart(2, '0');
    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  } catch {
    return String(datetimeStr).replace(' ', 'T').slice(0, 16);
  }
}

// Helper: Format datetime for UI display
function formatDisplayDateTime(datetimeStr?: string): string {
  if (!datetimeStr) return 'Not configured';
  try {
    const date = new Date(datetimeStr);
    if (isNaN(date.getTime())) return datetimeStr;
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return datetimeStr;
  }
}

// Helper: Parse meal_items payload to string array safely
function parseMealItems(rawItems: any): string[] {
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

const MEAL_TYPE_THEMES: Record<
  MealType,
  {
    label: string;
    badgeStyle: string;
    textGradient: string;
    iconBg: string;
    borderGlow: string;
    topBarGradient: string;
  }
> = {
  breakfast: {
    label: 'Breakfast',
    badgeStyle: 'bg-amber-500/15 text-amber-600 border-amber-500/40 dark:bg-amber-400/15 dark:text-amber-300 dark:border-amber-400/40',
    textGradient: 'from-amber-500 to-orange-600',
    iconBg: 'bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-500/30',
    borderGlow: 'hover:border-amber-500/50 hover:shadow-[0_12px_40px_rgba(245,158,11,0.2)]',
    topBarGradient: 'from-amber-500 via-orange-500 to-yellow-500',
  },
  lunch: {
    label: 'Lunch',
    badgeStyle: 'bg-emerald-500/15 text-emerald-600 border-emerald-500/40 dark:bg-emerald-400/15 dark:text-emerald-300 dark:border-emerald-400/40',
    textGradient: 'from-emerald-500 to-teal-600',
    iconBg: 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border-emerald-500/30',
    borderGlow: 'hover:border-emerald-500/50 hover:shadow-[0_12px_40px_rgba(16,185,129,0.2)]',
    topBarGradient: 'from-emerald-500 via-teal-500 to-green-500',
  },
  snacks: {
    label: 'Snacks',
    badgeStyle: 'bg-purple-500/15 text-purple-600 border-purple-500/40 dark:bg-purple-400/15 dark:text-purple-300 dark:border-purple-400/40',
    textGradient: 'from-purple-500 to-indigo-600',
    iconBg: 'bg-purple-500/20 text-purple-600 dark:text-purple-300 border-purple-500/30',
    borderGlow: 'hover:border-purple-500/50 hover:shadow-[0_12px_40px_rgba(168,85,247,0.2)]',
    topBarGradient: 'from-purple-500 via-violet-500 to-pink-500',
  },
  dinner: {
    label: 'Dinner',
    badgeStyle: 'bg-cyan-500/15 text-cyan-600 border-cyan-500/40 dark:bg-cyan-400/15 dark:text-cyan-300 dark:border-cyan-400/40',
    textGradient: 'from-cyan-500 to-blue-600',
    iconBg: 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 border-cyan-500/30',
    borderGlow: 'hover:border-cyan-500/50 hover:shadow-[0_12px_40px_rgba(6,182,212,0.2)]',
    topBarGradient: 'from-cyan-500 via-blue-600 to-indigo-600',
  },
};

export default function AdminMealSettingsPage() {
  const [mealSettings, setMealSettings] = useState<MealSetting[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Modal & Form State (Isolated per session)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMealId, setEditingMealId] = useState<string | number | null>(null);
  const [deletingMealId, setDeletingMealId] = useState<string | number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [formState, setFormState] = useState<MealFormState>(DEFAULT_FORM_STATE);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Toast feedback
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    title: string;
    message: string;
  } | null>(null);

  const getApiUrl = () => {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    return baseUrl.replace(/\/$/, '');
  };

  // Fetch meal settings strictly from backend (GET /admin/meal-settings/)
  // NO FALLBACK MOCK DATA - Keeps skeleton / error state if backend is unresponsive
  const fetchMealSettings = useCallback(async (showRefreshing = false) => {
    if (showRefreshing) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setApiError(null);

    try {
      const response = await fetch(`${getApiUrl()}/admin/meal-settings/`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        const settingsList = Array.isArray(data)
          ? data
          : data?.data || data?.meal_settings || data?.settings || [];
        setMealSettings(settingsList);
      } else {
        const errText = `Server responded with status ${response.status}`;
        console.error('[MealSettings API Error]:', errText);
        setApiError(errText);
        setMealSettings([]);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Network error connecting to backend';
      console.error('[MealSettings Fetch Failed]:', msg);
      setApiError(`Backend unreachable at ${getApiUrl()}/admin/meal-settings/ (${msg})`);
      setMealSettings([]);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchMealSettings();
  }, [fetchMealSettings]);

  // Open Modal to Create New Setting
  const handleOpenCreateModal = () => {
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const dateStr = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`;

    setEditingMealId(null);
    setFormState({
      meal_type: 'breakfast',
      price: '50.00',
      itemsList: [],
      itemInput: '',
      booking_start_at: `${dateStr}T06:00`,
      booking_end_at: `${dateStr}T07:00`,
      meal_start_at: `${dateStr}T07:30`,
      meal_end_at: `${dateStr}T09:30`,
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Open Modal to Edit Existing Setting (Isolated per mealId)
  const handleOpenEditModal = (meal: MealSetting) => {
    const id = meal.meal_id ?? meal.mealId ?? meal.id;
    setEditingMealId(id ?? null);

    const mealType = meal.mealType || meal.meal_type || 'breakfast';
    const rawItems = meal.mealItems ?? meal.meal_items;
    const parsedItems = parseMealItems(rawItems);
    const bookingStart = meal.bookingStartAt || meal.booking_start_at;
    const bookingEnd = meal.bookingEndAt || meal.booking_end_at;
    const mealStart = meal.mealStartAt || meal.meal_start_at;
    const mealEnd = meal.mealEndAt || meal.meal_end_at;

    setFormState({
      meal_type: mealType as MealType,
      price: String(meal.price ?? '0.00'),
      itemsList: parsedItems,
      itemInput: '',
      booking_start_at: toDatetimeLocal(bookingStart),
      booking_end_at: toDatetimeLocal(bookingEnd),
      meal_start_at: toDatetimeLocal(mealStart),
      meal_end_at: toDatetimeLocal(mealEnd),
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Close Modal & Cleanly Reset Isolated Form State
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingMealId(null);
    setFormState(DEFAULT_FORM_STATE);
    setFormErrors({});
  };

  // Add Item Tag
  const handleAddItemTag = () => {
    const trimmed = formState.itemInput.trim();
    if (!trimmed) return;
    if (formState.itemsList.includes(trimmed)) {
      setFormErrors((prev) => ({ ...prev, itemInput: 'Item already added to list.' }));
      return;
    }
    setFormState((prev) => ({
      ...prev,
      itemsList: [...prev.itemsList, trimmed],
      itemInput: '',
    }));
    setFormErrors((prev) => ({ ...prev, itemInput: '' }));
  };

  // Keypress handler for item input
  const handleItemKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddItemTag();
    }
  };

  // Remove Item Tag
  const handleRemoveItemTag = (itemToRemove: string) => {
    setFormState((prev) => ({
      ...prev,
      itemsList: prev.itemsList.filter((item) => item !== itemToRemove),
    }));
  };

  // Form Validation
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formState.price || isNaN(Number(formState.price)) || Number(formState.price) < 0) {
      errors.price = 'Enter a valid numeric price (e.g. 50.00)';
    }

    if (formState.itemsList.length === 0) {
      errors.itemsList = 'Please add at least one menu item.';
    }

    if (!formState.booking_start_at) errors.booking_start_at = 'Booking start datetime is required.';
    if (!formState.booking_end_at) errors.booking_end_at = 'Booking end datetime is required.';
    if (!formState.meal_start_at) errors.meal_start_at = 'Meal start datetime is required.';
    if (!formState.meal_end_at) errors.meal_end_at = 'Meal end datetime is required.';

    if (
      formState.booking_start_at &&
      formState.booking_end_at &&
      new Date(formState.booking_start_at) >= new Date(formState.booking_end_at)
    ) {
      errors.booking_end_at = 'Booking end time must be after booking start time.';
    }

    if (
      formState.meal_start_at &&
      formState.meal_end_at &&
      new Date(formState.meal_start_at) >= new Date(formState.meal_end_at)
    ) {
      errors.meal_end_at = 'Meal end time must be after meal start time.';
    }

    const hasErrors = Object.keys(errors).length > 0;
    if (hasErrors) {
      console.warn('[MealSettings Form Validation Errors]:', errors);
    }
    setFormErrors(errors);
    return !hasErrors;
  };

  // Convert a datetime-local input string ("YYYY-MM-DDTHH:mm") to a plain local
  // datetime string ("YYYY-MM-DDTHH:mm:ss") WITHOUT converting to UTC.
  // The backend stores wall-clock (IST) times in a MySQL DATETIME column, so we
  // must never call toISOString() here as that shifts the time by -5:30.
  const toLocalDatetimeStr = (dateStr: string): string => {
    if (!dateStr) {
      // Fallback: current local time in YYYY-MM-DDTHH:mm:ss format
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}:00`;
    }
    // datetime-local gives "YYYY-MM-DDTHH:mm" — just ensure seconds are present
    const normalised = dateStr.includes('T') ? dateStr : dateStr.replace(' ', 'T');
    return normalised.length === 16 ? normalised + ':00' : normalised.slice(0, 19);
  };

  // Create Handler (POST /admin/meal-settings/)
  const handleCreateMealSetting = async () => {
    if (!validateForm()) {
      setToast({
        type: 'error',
        title: 'Validation Error',
        message: 'Please resolve form errors before submitting.',
      });
      return;
    }
    setIsSubmitting(true);

    const bookingStartIso = toLocalDatetimeStr(formState.booking_start_at);
    const bookingEndIso = toLocalDatetimeStr(formState.booking_end_at);
    const mealStartIso = toLocalDatetimeStr(formState.meal_start_at);
    const mealEndIso = toLocalDatetimeStr(formState.meal_end_at);

    const payload = {
      mealType: formState.meal_type,
      price: parseFloat(formState.price),
      mealItems: formState.itemsList,
      bookingStartAt: bookingStartIso,
      bookingEndAt: bookingEndIso,
      mealStartAt: mealStartIso,
      mealEndAt: mealEndIso,

      meal_type: formState.meal_type,
      meal_items: formState.itemsList,
      booking_start_at: bookingStartIso,
      booking_end_at: bookingEndIso,
      meal_start_at: mealStartIso,
      meal_end_at: mealEndIso,
    };

    const targetUrl = `${getApiUrl()}/admin/meal-settings/`;
    console.log('[MealSettings CREATE Request]:', targetUrl, payload);

    try {
      const response = await fetch(targetUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok || response.status === 201) {
        setToast({
          type: 'success',
          title: 'Meal Setting Created',
          message: `Successfully created ${MEAL_TYPE_THEMES[formState.meal_type].label} setting.`,
        });
        handleCloseModal();
        await fetchMealSettings();
      } else {
        const errText = `Server error ${response.status}`;
        setToast({
          type: 'error',
          title: 'Creation Failed',
          message: `Could not create meal setting (${errText}).`,
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Network error';
      setToast({
        type: 'error',
        title: 'Connection Error',
        message: `Failed to connect to backend: ${msg}`,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Update Handler (PATCH /admin/meal-settings/:mealId)
  const handleUpdateMealSetting = async () => {
    if (editingMealId === null || editingMealId === undefined) {
      console.warn('[MealSettings Update]: No editingMealId set.');
      return;
    }

    if (!validateForm()) {
      setToast({
        type: 'error',
        title: 'Validation Error',
        message: 'Please resolve form errors before updating.',
      });
      return;
    }
    setIsSubmitting(true);

    const bookingStartIso = toLocalDatetimeStr(formState.booking_start_at);
    const bookingEndIso = toLocalDatetimeStr(formState.booking_end_at);
    const mealStartIso = toLocalDatetimeStr(formState.meal_start_at);
    const mealEndIso = toLocalDatetimeStr(formState.meal_end_at);

    const payload = {
      mealType: formState.meal_type,
      price: parseFloat(formState.price),
      mealItems: formState.itemsList,
      bookingStartAt: bookingStartIso,
      bookingEndAt: bookingEndIso,
      mealStartAt: mealStartIso,
      mealEndAt: mealEndIso,

      meal_type: formState.meal_type,
      meal_items: formState.itemsList,
      booking_start_at: bookingStartIso,
      booking_end_at: bookingEndIso,
      meal_start_at: mealStartIso,
      meal_end_at: mealEndIso,
    };

    const targetUrl = `${getApiUrl()}/admin/meal-settings/${editingMealId}`;
    console.log('[MealSettings UPDATE Request]:', targetUrl, payload);

    try {
      const response = await fetch(targetUrl, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok || response.status === 200) {
        setToast({
          type: 'success',
          title: 'Meal Setting Updated',
          message: `Successfully updated ${MEAL_TYPE_THEMES[formState.meal_type].label} setting #${editingMealId}.`,
        });
        handleCloseModal();
        await fetchMealSettings();
      } else {
        const errText = `Server error ${response.status}`;
        setToast({
          type: 'error',
          title: 'Update Failed',
          message: `Could not update meal setting #${editingMealId} (${errText}).`,
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Network error';
      setToast({
        type: 'error',
        title: 'Connection Error',
        message: `Failed to connect to backend: ${msg}`,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Form Dispatcher
  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingMealId !== null && editingMealId !== undefined) {
      handleUpdateMealSetting();
    } else {
      handleCreateMealSetting();
    }
  };

  // Delete Handler (DELETE /admin/meal-settings/:mealId)
  const handleConfirmDelete = async () => {
    if (deletingMealId === null || deletingMealId === undefined) return;
    setIsDeleting(true);

    const targetUrl = `${getApiUrl()}/admin/meal-settings/${deletingMealId}`;
    console.log('[MealSettings DELETE Request]:', targetUrl);

    try {
      const response = await fetch(targetUrl, {
        method: 'DELETE',
      });

      if (response.ok || response.status === 200) {
        setToast({
          type: 'success',
          title: 'Meal Setting Deleted',
          message: `Successfully deleted meal setting #${deletingMealId}.`,
        });
        setDeletingMealId(null);
        await fetchMealSettings();
      } else {
        const errText = `Server error ${response.status}`;
        setToast({
          type: 'error',
          title: 'Delete Failed',
          message: `Could not delete meal setting (${errText}).`,
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Network error';
      setToast({
        type: 'error',
        title: 'Connection Error',
        message: `Failed to connect to backend: ${msg}`,
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AdminShell
      title="Meal Settings"
      subtitle="Manage meal pricing, menu items, and booking schedules"
      action={
        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={handleOpenCreateModal}
          className="rounded-lg"
        >
          Add meal setting
        </Button>
      }
    >
      {toast && (
        <Toast
          type={toast.type}
          title={toast.title}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      {/* Compact page toolbar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Typography variant="h2" color="primary" className="text-xl font-semibold tracking-tight">
            Configured meals
          </Typography>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {isLoading ? 'Loading meal settings…' : `${mealSettings.length} meal ${mealSettings.length === 1 ? 'setting' : 'settings'} configured`}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          leftIcon={<RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />}
          onClick={() => fetchMealSettings(true)}
          disabled={isRefreshing || isLoading}
          className="w-fit rounded-lg"
        >
          Refresh
        </Button>
      </div>

      {apiError && !isLoading && (
        <div className="mb-6 flex items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 dark:border-red-900/50 dark:bg-red-950/20">
          <div className="flex min-w-0 items-start gap-3">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-red-700 dark:text-red-300">Couldn’t load meal settings</p>
              <p className="mt-0.5 break-words text-xs text-red-600/80 dark:text-red-400/80">{apiError}</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchMealSettings()}
            className="shrink-0 rounded-lg border-red-200 text-red-600 hover:bg-red-100 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40"
          >
            Retry
          </Button>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="animate-pulse space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-slate-200 dark:bg-slate-800" />
                    <div className="space-y-2">
                      <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800" />
                      <div className="h-3 w-16 rounded bg-slate-200 dark:bg-slate-800" />
                    </div>
                  </div>
                  <div className="h-6 w-20 rounded bg-slate-200 dark:bg-slate-800" />
                </div>
                <div className="h-16 rounded-lg bg-slate-100 dark:bg-slate-800/60" />
                <div className="grid grid-cols-2 gap-3">
                  <div className="h-14 rounded-lg bg-slate-100 dark:bg-slate-800/60" />
                  <div className="h-14 rounded-lg bg-slate-100 dark:bg-slate-800/60" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : mealSettings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900/50">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            <Utensils className="h-5 w-5" />
          </div>
          <Typography variant="h2" color="primary" className="mt-4 text-lg font-semibold">
            No meal settings yet
          </Typography>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
            Add your first meal setting to configure its price, included items, and booking window.
          </p>
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={handleOpenCreateModal}
            className="mt-6 rounded-lg"
          >
            Add meal setting
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {mealSettings.map((meal, index) => {
            const id = meal?.meal_id ?? meal?.mealId ?? meal?.id ?? index;
            const mealType = (meal?.mealType || meal?.meal_type || 'breakfast') as MealType;
            const theme = MEAL_TYPE_THEMES[mealType] || MEAL_TYPE_THEMES.breakfast;
            const rawItems = meal?.mealItems ?? meal?.meal_items;
            const items = parseMealItems(rawItems);
            const bookingStart = meal?.bookingStartAt || meal?.booking_start_at;
            const bookingEnd = meal?.bookingEndAt || meal?.booking_end_at;
            const mealStart = meal?.mealStartAt || meal?.meal_start_at;
            const mealEnd = meal?.mealEndAt || meal?.meal_end_at;
            const formattedPrice =
              typeof meal?.price === 'number'
                ? meal.price.toFixed(2)
                : parseFloat(String(meal?.price || 0)).toFixed(2);

            return (
              <Card
                key={id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="h-1 w-full bg-slate-200 dark:bg-slate-800">
                  <div className="h-full w-1/3 bg-slate-500 dark:bg-slate-400" />
                </div>

                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        <Utensils className="h-4.5 w-4.5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-semibold capitalize text-slate-900 dark:text-slate-100">
                            {theme.label}
                          </h3>
                          <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                            {mealType}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-400">Setting #{id}</p>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="text-lg font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        ₹{formattedPrice}
                      </div>
                      <div className="text-[10px] uppercase tracking-wide text-slate-400">per pass</div>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Menu items</span>
                      <span className="text-xs text-slate-400">{items.length}</span>
                    </div>
                    <div className="flex min-h-8 flex-wrap gap-1.5">
                      {items.length > 0 ? (
                        items.map((item, idx) => (
                          <span
                            key={idx}
                            className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          >
                            {item}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs italic text-slate-400">No menu items configured</span>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/30">
                      <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        <Calendar className="h-3.5 w-3.5" />
                        Booking window
                      </div>
                      <div className="mt-2 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                        <div>{formatDisplayDateTime(bookingStart)}</div>
                        <div className="flex items-center gap-1 text-slate-400">
                          <ArrowRight className="h-3 w-3" />
                          {formatDisplayDateTime(bookingEnd)}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/30">
                      <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        <Clock className="h-3.5 w-3.5" />
                        Serving window
                      </div>
                      <div className="mt-2 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                        <div>{formatDisplayDateTime(mealStart)}</div>
                        <div className="flex items-center gap-1 text-slate-400">
                          <ArrowRight className="h-3 w-3" />
                          {formatDisplayDateTime(mealEnd)}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                    <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Active
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<Edit2 className="h-3.5 w-3.5" />}
                        onClick={() => handleOpenEditModal(meal)}
                        className="rounded-lg"
                      >
                        Edit
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                        onClick={() => setDeletingMealId(id)}
                        className="rounded-lg"
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create / Edit modal — functionality unchanged */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={
          <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <Layers className="h-4 w-4" />
            </div>
            <span className="font-semibold">
              {editingMealId !== null ? 'Edit meal setting' : 'Create meal setting'}
            </span>
          </div>
        }
        subtitle={
          editingMealId !== null
            ? `Update meal setting #${editingMealId}`
            : 'Configure the meal, menu, price, and schedule'
        }
        maxWidth="lg"
        footer={
          <div className="flex w-full items-center justify-end gap-2">
            <Button variant="outline" size="md" onClick={handleCloseModal} disabled={isSubmitting} className="rounded-lg">
              Cancel
            </Button>
            <Button
              variant="primary"
              size="md"
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
              onClick={handleSubmitForm}
              disabled={isSubmitting}
              className="rounded-lg"
            >
              {isSubmitting ? 'Saving…' : editingMealId !== null ? 'Save changes' : 'Create setting'}
            </Button>
          </div>
        }
      >
        <form onSubmit={handleSubmitForm} className="space-y-6 pt-1">
          <div>
            <label className="mb-2 block text-xs font-medium text-slate-600 dark:text-slate-300">Meal type</label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(['breakfast', 'lunch', 'snacks', 'dinner'] as MealType[]).map((type) => {
                const isSelected = formState.meal_type === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setFormState((prev) => ({ ...prev, meal_type: type }))}
                    className={`h-10 rounded-lg border px-3 text-xs font-medium capitalize transition-colors ${isSelected
                        ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                  >
                    {MEAL_TYPE_THEMES[type].label}
                  </button>
                );
              })}
            </div>
          </div>

          <Input
            label="Pass price"
            type="number"
            step="0.01"
            min="0"
            value={formState.price}
            onChange={(e) => setFormState((prev) => ({ ...prev, price: e.target.value }))}
            placeholder="50.00"
            leftIcon={<span className="text-sm font-medium">₹</span>}
            error={formErrors.price}
          />

          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">Menu items</label>
            <div className="flex gap-2">
              <Input
                type="text"
                value={formState.itemInput}
                onChange={(e) => setFormState((prev) => ({ ...prev, itemInput: e.target.value }))}
                onKeyDown={handleItemKeyDown}
                placeholder="e.g. Masala Dosa"
                className="flex-1"
                error={formErrors.itemInput}
              />
              <Button type="button" variant="secondary" size="md" onClick={handleAddItemTag} className="shrink-0 rounded-lg">
                Add
              </Button>
            </div>
            <div className="flex min-h-[52px] flex-wrap items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/40">
              {formState.itemsList.length > 0 ? (
                formState.itemsList.map((item, idx) => (
                  <Badge
                    key={idx}
                    variant="primary"
                    size="md"
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    {item}
                    <button
                      type="button"
                      onClick={() => handleRemoveItemTag(item)}
                      className="ml-0.5 rounded p-0.5 text-slate-400 hover:text-red-500"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </Badge>
                ))
              ) : (
                <span className="text-xs text-slate-400">No menu items added yet.</span>
              )}
            </div>
            {formErrors.itemsList && <span className="block text-xs text-red-500">{formErrors.itemsList}</span>}
          </div>

          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <div className="mb-4 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-slate-500" />
              <div>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">Booking window</p>
                <p className="text-xs text-slate-400">When students can book this meal</p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input
                label="Booking start"
                type="datetime-local"
                value={formState.booking_start_at}
                onChange={(e) => setFormState((prev) => ({ ...prev, booking_start_at: e.target.value }))}
                error={formErrors.booking_start_at}
              />
              <Input
                label="Booking end"
                type="datetime-local"
                value={formState.booking_end_at}
                onChange={(e) => setFormState((prev) => ({ ...prev, booking_end_at: e.target.value }))}
                error={formErrors.booking_end_at}
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <div className="mb-4 flex items-center gap-2">
              <Clock className="h-4 w-4 text-slate-500" />
              <div>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">Serving window</p>
                <p className="text-xs text-slate-400">When the meal is available</p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input
                label="Serving start"
                type="datetime-local"
                value={formState.meal_start_at}
                onChange={(e) => setFormState((prev) => ({ ...prev, meal_start_at: e.target.value }))}
                error={formErrors.meal_start_at}
              />
              <Input
                label="Serving end"
                type="datetime-local"
                value={formState.meal_end_at}
                onChange={(e) => setFormState((prev) => ({ ...prev, meal_end_at: e.target.value }))}
                error={formErrors.meal_end_at}
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation — functionality unchanged */}
      <Modal
        isOpen={deletingMealId !== null}
        onClose={() => setDeletingMealId(null)}
        title={
          <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-red-50 dark:border-red-900/50 dark:bg-red-950/30">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <span className="font-semibold">Delete meal setting?</span>
          </div>
        }
        subtitle={`Meal setting #${deletingMealId}`}
        maxWidth="sm"
        footer={
          <div className="flex w-full items-center justify-end gap-2">
            <Button variant="outline" size="md" onClick={() => setDeletingMealId(null)} disabled={isDeleting} className="rounded-lg">
              Cancel
            </Button>
            <Button
              variant="danger"
              size="md"
              leftIcon={<Trash2 className="h-4 w-4" />}
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="rounded-lg"
            >
              {isDeleting ? 'Deleting…' : 'Delete setting'}
            </Button>
          </div>
        }
      >
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900/50 dark:bg-red-950/20">
          <p className="text-sm leading-relaxed text-red-700 dark:text-red-300">
            This permanently removes meal setting <strong>#{deletingMealId}</strong>. This action cannot be undone.
          </p>
        </div>
      </Modal>
    </AdminShell>
  );
}
