'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { AdminShell } from '@/components/shells/AdminShell';
import { Typography } from '@/components/ui/Typography';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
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
    const dateStr = tomorrow.toISOString().split('T')[0];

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

  const toIsoStr = (dateStr: string): string => {
    if (!dateStr) return new Date().toISOString();
    const formatted = dateStr.includes('T') ? dateStr : dateStr.replace(' ', 'T');
    const d = new Date(formatted);
    return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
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

    const bookingStartIso = toIsoStr(formState.booking_start_at);
    const bookingEndIso = toIsoStr(formState.booking_end_at);
    const mealStartIso = toIsoStr(formState.meal_start_at);
    const mealEndIso = toIsoStr(formState.meal_end_at);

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

    const bookingStartIso = toIsoStr(formState.booking_start_at);
    const bookingEndIso = toIsoStr(formState.booking_end_at);
    const mealStartIso = toIsoStr(formState.meal_start_at);
    const mealEndIso = toIsoStr(formState.meal_end_at);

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
      title="Meal Settings Management"
      subtitle="Configure meal types, pass pricing, included menu items, and booking windows"
      action={
        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus className="w-4.5 h-4.5" />}
          onClick={handleOpenCreateModal}
          className="bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 text-white hover:opacity-95 hover:shadow-[0_0_25px_rgba(6,182,212,0.4)] border border-cyan-400/30 rounded-xl transition-all duration-200 active:scale-[0.98]"
        >
          Add Meal Setting
        </Button>
      }
    >
      {/* Toast Feedback */}
      {toast && (
        <Toast
          type={toast.type}
          title={toast.title}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      {/* Hero Operational Metric Header */}
      <div className="relative mb-8 overflow-hidden rounded-3xl bg-slate-900 border border-slate-800 p-6 sm:p-8 shadow-2xl text-white">
        {/* Glow ambient background elements */}
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-12 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold tracking-wide uppercase">
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              Realtime Mess Operational Control
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-100 font-sans">
              Campus Dining & Meal Rules Matrix
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Define pricing thresholds, menu compositions, and exact automated cutoff windows for student meal pass bookings.
            </p>
          </div>

          {/* Quick Metrics & Controls */}
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            <div className="px-4 py-3 bg-slate-800/80 backdrop-blur-md rounded-2xl border border-slate-700/60 min-w-[130px]">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Total Settings
              </span>
              <span className="text-xl font-bold text-slate-100">
                {isLoading ? '...' : mealSettings.length}
              </span>
            </div>

            <div className="px-4 py-3 bg-slate-800/80 backdrop-blur-md rounded-2xl border border-slate-700/60 min-w-[140px]">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                API Endpoint
              </span>
              <span className="text-xs font-mono text-cyan-400 flex items-center gap-1 mt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                GET/POST/PATCH
              </span>
            </div>

            <Button
              variant="outline"
              size="md"
              leftIcon={<RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />}
              onClick={() => fetchMealSettings(true)}
              disabled={isRefreshing || isLoading}
              className="border-slate-700 text-slate-200 hover:bg-slate-800 rounded-xl"
            >
              Sync API
            </Button>
          </div>
        </div>
      </div>

      {/* API Unreachable Error Banner (No hardcoded fallback items) */}
      {apiError && !isLoading && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-start justify-between gap-3 text-red-600 dark:text-red-400">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold">Backend Communication Notice</h4>
              <p className="text-xs mt-0.5 opacity-90">{apiError}</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchMealSettings()}
            className="border-red-500/40 text-red-500 hover:bg-red-500/10 shrink-0"
          >
            Retry Connection
          </Button>
        </div>
      )}

      {/* SKELETON LOADING STATE (When fetching backend API) */}
      {isLoading ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="h-4 w-48 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
            <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="bg-white/60 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 space-y-4 animate-pulse shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
                    <div className="space-y-2">
                      <div className="w-28 h-5 bg-slate-200 dark:bg-slate-800 rounded-md" />
                      <div className="w-16 h-3 bg-slate-200 dark:bg-slate-800 rounded-md" />
                    </div>
                  </div>
                  <div className="w-20 h-7 bg-slate-200 dark:bg-slate-800 rounded-lg" />
                </div>
                <div className="space-y-2 pt-2">
                  <div className="w-24 h-3 bg-slate-200 dark:bg-slate-800 rounded-md" />
                  <div className="flex gap-2">
                    <div className="w-20 h-6 bg-slate-200 dark:bg-slate-800 rounded-full" />
                    <div className="w-24 h-6 bg-slate-200 dark:bg-slate-800 rounded-full" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="h-16 bg-slate-100 dark:bg-slate-800/50 rounded-xl" />
                  <div className="h-16 bg-slate-100 dark:bg-slate-800/50 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : mealSettings.length === 0 ? (
        /* EMPTY STATE (Clean state when backend has 0 entries) */
        <div className="text-center py-20 px-6 bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-slate-200/80 dark:border-slate-800/80 shadow-md">
          <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-500 mx-auto mb-4 shadow-inner">
            <Utensils className="w-8 h-8" />
          </div>
          <Typography variant="h2" color="primary" className="font-extrabold tracking-tight">
            No Meal Settings Found
          </Typography>
          <Typography variant="body" color="muted" className="mt-2 max-w-md mx-auto leading-relaxed">
            There are no meal configurations registered in the database. Add your first meal setting to start accepting bookings.
          </Typography>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Button
              variant="primary"
              size="lg"
              leftIcon={<Plus className="w-5 h-5" />}
              onClick={handleOpenCreateModal}
              className="bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:shadow-[0_0_25px_rgba(6,182,212,0.4)] rounded-xl"
            >
              Add New Meal Setting
            </Button>
            <Button
              variant="outline"
              size="lg"
              leftIcon={<RefreshCw className="w-4 h-4" />}
              onClick={() => fetchMealSettings()}
              className="rounded-xl"
            >
              Refresh API
            </Button>
          </div>
        </div>
      ) : (
        /* MEAL SETTINGS CARDS GRID */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
              <div
                key={id}
                className={`group relative bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.3)] transition-all duration-300 ${theme.borderGlow} flex flex-col justify-between overflow-hidden`}
              >
                {/* Decorative Top Accent Bar */}
                <div
                  className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${theme.topBarGradient}`}
                />

                <div>
                  {/* Card Header: Type Badge & Price */}
                  <div className="flex items-start justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center font-extrabold border shadow-xs ${theme.iconBg}`}
                      >
                        <Utensils className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight capitalize">
                            {theme.label}
                          </h3>
                          <span
                            className={`px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider border ${theme.badgeStyle}`}
                          >
                            {mealType}
                          </span>
                        </div>
                        <span className="text-xs font-mono text-slate-400 mt-0.5 block">
                          ID: #{id}
                        </span>
                      </div>
                    </div>

                    {/* Price Tag with Glow */}
                    <div className="text-right">
                      <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight font-mono">
                        <span className="text-cyan-500 text-lg mr-0.5">₹</span>
                        {formattedPrice}
                      </div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                        per booking pass
                      </span>
                    </div>
                  </div>

                  {/* Included Menu Items */}
                  <div className="mb-6 space-y-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                      Included Menu Items ({items.length})
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {items.length > 0 ? (
                        items.map((item, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 dark:bg-slate-800/90 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700/80 rounded-xl text-xs font-semibold shadow-2xs"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
                            {item}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-400 italic">No menu items configured</span>
                      )}
                    </div>
                  </div>

                  {/* Time Windows Container */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 p-4 bg-slate-50/90 dark:bg-slate-950/60 rounded-2xl border border-slate-200/80 dark:border-slate-800 mb-6">
                    {/* Booking Window */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                        <Calendar className="w-3.5 h-3.5" />
                        Booking Window
                      </div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {formatDisplayDateTime(meal.booking_start_at)}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <ArrowRight className="w-3 h-3" />
                        {formatDisplayDateTime(meal.booking_end_at)}
                      </div>
                    </div>

                    {/* Meal Serving Window */}
                    <div className="space-y-1 border-t sm:border-t-0 sm:border-l border-slate-200 dark:border-slate-800 pt-2.5 sm:pt-0 sm:pl-3.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                        <Clock className="w-3.5 h-3.5" />
                        Serving Window
                      </div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {formatDisplayDateTime(meal.meal_start_at)}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <ArrowRight className="w-3 h-3" />
                        {formatDisplayDateTime(meal.meal_end_at)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      Active Operational Rule
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Edit2 className="w-3.5 h-3.5" />}
                      onClick={() => handleOpenEditModal(meal)}
                      className="border-slate-300 dark:border-slate-700 hover:border-cyan-500/50 hover:text-cyan-400 rounded-xl transition-all"
                    >
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                      onClick={() => setDeletingMealId(id)}
                      className="rounded-xl bg-red-500/10 text-red-600 border border-red-500/30 hover:bg-red-600 hover:text-white transition-all"
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* FORM MODAL (Isolated Draft State per Edit/Create Session) */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={
          <div className="flex items-center gap-2.5 text-slate-900 dark:text-slate-100">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-500">
              <Layers className="w-4.5 h-4.5" />
            </div>
            <span className="font-bold">
              {editingMealId !== null ? 'Edit Meal Setting' : 'Create Meal Setting'}
            </span>
          </div>
        }
        subtitle={
          editingMealId !== null
            ? `Updating configuration for Meal Setting #${editingMealId}`
            : 'Configure new meal schedule, menu items, and pricing rule'
        }
        maxWidth="lg"
        footer={
          <div className="flex items-center justify-end gap-3 w-full">
            <Button variant="outline" size="md" onClick={handleCloseModal} disabled={isSubmitting} className="rounded-xl">
              Cancel
            </Button>
            <Button
              variant="primary"
              size="md"
              leftIcon={<CheckCircle2 className="w-4 h-4" />}
              onClick={handleSubmitForm}
              disabled={isSubmitting}
              className="bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] rounded-xl"
            >
              {isSubmitting ? 'Saving to Database...' : editingMealId !== null ? 'Save Changes' : 'Create Setting'}
            </Button>
          </div>
        }
      >
        <form onSubmit={handleSubmitForm} className="space-y-6 pt-1">
          {/* Meal Type Radio Selection */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Meal Type Enum (meal_type)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(['breakfast', 'lunch', 'snacks', 'dinner'] as MealType[]).map((type) => {
                const isSelected = formState.meal_type === type;
                const theme = MEAL_TYPE_THEMES[type];
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setFormState((prev) => ({ ...prev, meal_type: type }))}
                    className={`h-11 px-3 rounded-xl border text-xs font-bold capitalize flex items-center justify-center gap-2 transition-all cursor-pointer ${isSelected
                      ? 'bg-slate-900 dark:bg-slate-800 text-cyan-400 border-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                      : 'bg-slate-50 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/50'
                      }`}
                  >
                    <Utensils className="w-3.5 h-3.5" />
                    {theme.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price Input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Pass Price (decimal 10,2)
            </label>
            <div className="relative">
              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">
                ₹
              </div>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formState.price}
                onChange={(e) => setFormState((prev) => ({ ...prev, price: e.target.value }))}
                placeholder="50.00"
                className={`w-full h-11 pl-8 pr-4 bg-slate-50 dark:bg-slate-900/80 border rounded-xl text-sm font-semibold text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all ${formErrors.price ? 'border-red-500 focus:ring-red-500/20' : 'border-slate-300 dark:border-slate-700/80'
                  }`}
              />
            </div>
            {formErrors.price && (
              <span className="text-xs font-medium text-red-500 mt-1 block">{formErrors.price}</span>
            )}
          </div>

          {/* Meal Items Tag Manager (JSON Payload) */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Menu Items (meal_items JSON)
            </label>
            <div className="flex gap-2 mb-2.5">
              <input
                type="text"
                value={formState.itemInput}
                onChange={(e) => setFormState((prev) => ({ ...prev, itemInput: e.target.value }))}
                onKeyDown={handleItemKeyDown}
                placeholder="Type item (e.g. Masala Dosa) & press Enter"
                className="flex-1 h-11 px-4 bg-slate-50 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700/80 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all"
              />
              <Button type="button" variant="secondary" size="md" onClick={handleAddItemTag} className="rounded-xl">
                Add Item
              </Button>
            </div>

            <div className="min-h-[60px] p-3.5 bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-wrap gap-2">
              {formState.itemsList.length > 0 ? (
                formState.itemsList.map((item, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-cyan-500/10 dark:bg-cyan-400/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30 rounded-xl text-xs font-semibold"
                  >
                    {item}
                    <button
                      type="button"
                      onClick={() => handleRemoveItemTag(item)}
                      className="hover:text-red-500 transition-colors p-0.5 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400 italic">No menu items added yet. Type an item above and click Add.</span>
              )}
            </div>
            {formErrors.itemsList && (
              <span className="text-xs font-medium text-red-500 mt-1 block">{formErrors.itemsList}</span>
            )}
          </div>

          {/* Booking Start & End Window */}
          <div className="p-4 bg-slate-50/80 dark:bg-slate-950/50 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              <Calendar className="w-4 h-4" />
              Booking Window (booking_start_at & booking_end_at)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Booking Start Datetime
                </label>
                <input
                  type="datetime-local"
                  value={formState.booking_start_at}
                  onChange={(e) => setFormState((prev) => ({ ...prev, booking_start_at: e.target.value }))}
                  className={`w-full h-10 px-3 bg-white dark:bg-slate-900 border rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 ${formErrors.booking_start_at ? 'border-red-500' : 'border-slate-300 dark:border-slate-700'
                    }`}
                />
                {formErrors.booking_start_at && (
                  <span className="text-[11px] text-red-500 mt-0.5 block">{formErrors.booking_start_at}</span>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Booking End Datetime
                </label>
                <input
                  type="datetime-local"
                  value={formState.booking_end_at}
                  onChange={(e) => setFormState((prev) => ({ ...prev, booking_end_at: e.target.value }))}
                  className={`w-full h-10 px-3 bg-white dark:bg-slate-900 border rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 ${formErrors.booking_end_at ? 'border-red-500' : 'border-slate-300 dark:border-slate-700'
                    }`}
                />
                {formErrors.booking_end_at && (
                  <span className="text-[11px] text-red-500 mt-0.5 block">{formErrors.booking_end_at}</span>
                )}
              </div>
            </div>
          </div>

          {/* Meal Start & End Window */}
          <div className="p-4 bg-slate-50/80 dark:bg-slate-950/50 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <Clock className="w-4 h-4" />
              Meal Serving Window (meal_start_at & meal_end_at)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Meal Serving Start
                </label>
                <input
                  type="datetime-local"
                  value={formState.meal_start_at}
                  onChange={(e) => setFormState((prev) => ({ ...prev, meal_start_at: e.target.value }))}
                  className={`w-full h-10 px-3 bg-white dark:bg-slate-900 border rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 ${formErrors.meal_start_at ? 'border-red-500' : 'border-slate-300 dark:border-slate-700'
                    }`}
                />
                {formErrors.meal_start_at && (
                  <span className="text-[11px] text-red-500 mt-0.5 block">{formErrors.meal_start_at}</span>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Meal Serving End
                </label>
                <input
                  type="datetime-local"
                  value={formState.meal_end_at}
                  onChange={(e) => setFormState((prev) => ({ ...prev, meal_end_at: e.target.value }))}
                  className={`w-full h-10 px-3 bg-white dark:bg-slate-900 border rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 ${formErrors.meal_end_at ? 'border-red-500' : 'border-slate-300 dark:border-slate-700'
                    }`}
                />
                {formErrors.meal_end_at && (
                  <span className="text-[11px] text-red-500 mt-0.5 block">{formErrors.meal_end_at}</span>
                )}
              </div>
            </div>
          </div>
        </form>
      </Modal>

      {/* DELETE CONFIRMATION MODAL */}
      <Modal
        isOpen={deletingMealId !== null}
        onClose={() => setDeletingMealId(null)}
        title={
          <div className="flex items-center gap-2.5 text-red-600 dark:text-red-400 font-bold">
            <div className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-500">
              <AlertTriangle className="w-4.5 h-4.5" />
            </div>
            <span>Confirm Delete Meal Setting</span>
          </div>
        }
        subtitle={`Permanently removing meal setting #${deletingMealId}`}
        maxWidth="sm"
        footer={
          <div className="flex items-center justify-end gap-3 w-full">
            <Button
              variant="outline"
              size="md"
              onClick={() => setDeletingMealId(null)}
              disabled={isDeleting}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="md"
              leftIcon={<Trash2 className="w-4 h-4" />}
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="bg-gradient-to-r from-red-600 to-rose-600 hover:shadow-[0_0_18px_rgba(225,29,72,0.4)] rounded-xl"
            >
              {isDeleting ? 'Deleting...' : 'Delete Setting'}
            </Button>
          </div>
        }
      >
        <div className="space-y-3 pt-1">
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            Are you sure you want to delete meal setting <strong className="text-slate-900 dark:text-slate-100 font-mono">#{deletingMealId}</strong>?
          </p>
          <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-xl text-xs text-red-700 dark:text-red-300 font-medium">
            This action cannot be undone and will issue HTTP <code className="font-mono font-bold">DELETE /admin/meal-settings/{deletingMealId}</code> to the backend.
          </div>
        </div>
      </Modal>
    </AdminShell>
  );
}
