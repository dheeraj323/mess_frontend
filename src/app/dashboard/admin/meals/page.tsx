'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { AdminShell } from '@/components/shells/AdminShell';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Toast } from '@/components/ui/Toast';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { KpiCard } from '@/components/ui/KpiCard';
import { Search } from '@/components/ui/Search';
import { EmptyState } from '@/components/ui/EmptyState';
import { DashboardSkeleton } from '@/components/ui/DashboardSkeleton';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/Table';
import { MealRecord, DbMealType, DerivedMealStatus } from '@/types';
import {
  fetchMeals,
  createMeal,
  updateMeal,
  deleteMeal as deleteMealApi,
  CreateMealPayload,
} from './mealsApi';
import {
  ChefHat,
  Plus,
  Edit2,
  Trash2,
  Copy,
  Calendar,
  Clock,
  IndianRupee,
  Tag,
  CheckCircle2,
  XCircle,
  AlertCircle,
  LayoutGrid,
  List,
  Sparkles,
  ArrowUp,
  ArrowDown,
  Lock,
  Utensils,
  CalendarDays,
  Check,
  AlertTriangle,
  RefreshCw,
  Sun,
  Coffee,
  Moon,
  Cookie,
  Loader2,
} from 'lucide-react';

export default function AdminMealsPage() {
  const [meals, setMeals] = useState<MealRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [dateFilterMode, setDateFilterMode] = useState<'all' | 'today' | 'tomorrow' | 'this_week' | 'next_week' | 'custom'>('all');
  const [customDate, setCustomDate] = useState<string>('');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  // ── Independent loading states ──────────────────────────
  const [isCreating, setIsCreating] = useState(false);
  const [updatingMealIds, setUpdatingMealIds] = useState<Set<number>>(new Set());
  const [deletingMealId, setDeletingMealId] = useState<number | null>(null);
  const [isDeletingInProgress, setIsDeletingInProgress] = useState(false);

  // Unsaved Changes Protection State
  const [showUnsavedConfirm, setShowUnsavedConfirm] = useState(false);

  // Toast State
  const [toast, setToast] = useState<{
    show: boolean;
    type: 'success' | 'info' | 'error';
    title: string;
    message: string;
  }>({
    show: false,
    type: 'success',
    title: '',
    message: '',
  });

  const triggerToast = (type: 'success' | 'info' | 'error', title: string, message: string) => {
    setToast({ show: true, type, title, message });
    setTimeout(() => setToast((prev) => ({ ...prev, show: false })), 4000);
  };

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMeal, setEditingMeal] = useState<MealRecord | null>(null);

  // Form State
  const [formMealType, setFormMealType] = useState<DbMealType>('breakfast');
  const [formMealDate, setFormMealDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [formPrice, setFormPrice] = useState<string>('50.00');
  const [formItemsText, setFormItemsText] = useState<string>('');
  const [formItemsList, setFormItemsList] = useState<string[]>([]);
  const [itemInput, setItemInput] = useState<string>('');
  const [jsonMode, setJsonMode] = useState<boolean>(false);

  const [formBookingStart, setFormBookingStart] = useState<string>('');
  const [formBookingEnd, setFormBookingEnd] = useState<string>('');
  const [formMealStart, setFormMealStart] = useState<string>('');
  const [formMealEnd, setFormMealEnd] = useState<string>('');

  // Form Errors & Dirty state
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isFormDirty, setIsFormDirty] = useState(false);

  // ── Load meals from API on mount ────────────────────────
  const loadMeals = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchMeals();
      setMeals(data);
    } catch {
      triggerToast('error', 'Load Failed', 'Could not fetch meals. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMeals();
  }, [loadMeals]);

  // Get Derived Meal Status
  const getDerivedMealStatus = (meal: MealRecord): DerivedMealStatus => {
    const now = new Date();
    const bStart = new Date(meal.booking_start_at.replace(' ', 'T'));
    const bEnd = new Date(meal.booking_end_at.replace(' ', 'T'));
    const mStart = new Date(meal.meal_start_at.replace(' ', 'T'));
    const mEnd = new Date(meal.meal_end_at.replace(' ', 'T'));

    if (now < bStart) return 'Upcoming';
    if (now >= bStart && now <= bEnd) return 'Booking Open';
    if (now > bEnd && now < mStart) return 'Booking Closed';
    if (now >= mStart && now <= mEnd) return 'Meal In Progress';
    return 'Completed';
  };

  // Open modal for Create
  const handleOpenCreateModal = () => {
    const today = new Date().toISOString().split('T')[0];
    setEditingMeal(null);
    setFormMealType('breakfast');
    setFormMealDate(today);
    setFormPrice('50.00');
    setFormItemsList(['Masala Dosa', 'Sambar', 'Coconut Chutney', 'Filter Coffee']);
    setFormItemsText(JSON.stringify(['Masala Dosa', 'Sambar', 'Coconut Chutney', 'Filter Coffee'], null, 2));
    setFormBookingStart(`${today}T00:00`);
    setFormBookingEnd(`${today}T06:30`);
    setFormMealStart(`${today}T07:30`);
    setFormMealEnd(`${today}T09:30`);
    setJsonMode(false);
    setFormErrors({});
    setIsFormDirty(false);
    setIsModalOpen(true);
  };

  // Open modal for Edit
  const handleOpenEditModal = (meal: MealRecord) => {
    setEditingMeal(meal);
    setFormMealType(meal.meal_type);
    setFormMealDate(meal.meal_date);
    setFormPrice(meal.price.toFixed(2));

    const items = Array.isArray(meal.meal_items)
      ? meal.meal_items
      : meal.meal_items && typeof meal.meal_items === 'object'
      ? Object.values(meal.meal_items)
      : [];
    setFormItemsList(items);
    setFormItemsText(JSON.stringify(meal.meal_items ?? [], null, 2));

    setFormBookingStart(meal.booking_start_at.replace(' ', 'T').substring(0, 16));
    setFormBookingEnd(meal.booking_end_at.replace(' ', 'T').substring(0, 16));
    setFormMealStart(meal.meal_start_at.replace(' ', 'T').substring(0, 16));
    setFormMealEnd(meal.meal_end_at.replace(' ', 'T').substring(0, 16));

    setJsonMode(false);
    setFormErrors({});
    setIsFormDirty(false);
    setIsModalOpen(true);
  };

  // Safe Close Modal with unsaved changes check
  const handleAttemptCloseModal = () => {
    if (isFormDirty) {
      setShowUnsavedConfirm(true);
    } else {
      setIsModalOpen(false);
    }
  };

  // Add food item chip
  const handleAddItemChip = () => {
    if (!itemInput.trim()) return;
    const updated = [...formItemsList, itemInput.trim()];
    setFormItemsList(updated);
    setFormItemsText(JSON.stringify(updated, null, 2));
    setItemInput('');
    setIsFormDirty(true);
  };

  // Remove food item chip
  const handleRemoveItemChip = (index: number) => {
    const updated = formItemsList.filter((_, i) => i !== index);
    setFormItemsList(updated);
    setFormItemsText(JSON.stringify(updated, null, 2));
    setIsFormDirty(true);
  };

  // Move food item up
  const handleMoveItemUp = (index: number) => {
    if (index === 0) return;
    const updated = [...formItemsList];
    const temp = updated[index];
    updated[index] = updated[index - 1];
    updated[index - 1] = temp;
    setFormItemsList(updated);
    setFormItemsText(JSON.stringify(updated, null, 2));
    setIsFormDirty(true);
  };

  // Move food item down
  const handleMoveItemDown = (index: number) => {
    if (index === formItemsList.length - 1) return;
    const updated = [...formItemsList];
    const temp = updated[index];
    updated[index] = updated[index + 1];
    updated[index + 1] = temp;
    setFormItemsList(updated);
    setFormItemsText(JSON.stringify(updated, null, 2));
    setIsFormDirty(true);
  };

  // Edit food item inline
  const handleEditItemInline = (index: number, newName: string) => {
    const updated = [...formItemsList];
    updated[index] = newName;
    setFormItemsList(updated);
    setFormItemsText(JSON.stringify(updated, null, 2));
    setIsFormDirty(true);
  };

  // Check duplicate meal detection
  const isDuplicateMeal = useMemo(() => {
    return meals.some(
      (m) =>
        m.meal_date === formMealDate &&
        m.meal_type === formMealType &&
        m.meal_id !== editingMeal?.meal_id
    );
  }, [meals, formMealDate, formMealType, editingMeal]);

  // Validation before saving
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formMealType) errors.meal_type = 'Meal type is required.';
    if (!formMealDate) errors.meal_date = 'Meal date is required.';

    const numPrice = parseFloat(formPrice);
    if (isNaN(numPrice) || numPrice < 0) {
      errors.price = 'Price must be a valid non-negative number.';
    }

    if (!formBookingStart) errors.booking_start = 'Booking start is required.';
    if (!formBookingEnd) errors.booking_end = 'Booking end is required.';
    if (!formMealStart) errors.meal_start = 'Service start is required.';
    if (!formMealEnd) errors.meal_end = 'Service end is required.';

    if (formBookingStart && formBookingEnd && formBookingStart >= formBookingEnd) {
      errors.booking_window = 'Booking start must be before booking end.';
    }

    if (formMealStart && formMealEnd && formMealStart >= formMealEnd) {
      errors.meal_window = 'Service start must be before service end.';
    }

    if (jsonMode) {
      try {
        JSON.parse(formItemsText);
      } catch {
        errors.meal_items = 'Invalid JSON syntax for menu items.';
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Build payload from form state
  const buildPayload = (): CreateMealPayload => {
    let parsedItems: any = formItemsList;
    if (jsonMode) {
      try {
        parsedItems = JSON.parse(formItemsText);
      } catch {
        parsedItems = formItemsList;
      }
    }

    const fmt = (v: string) => {
      const base = v.replace('T', ' ');
      return base.length === 16 ? base + ':00' : base;
    };

    return {
      meal_type: formMealType,
      meal_date: formMealDate,
      price: parseFloat(formPrice) || 0,
      meal_items: parsedItems,
      booking_start_at: fmt(formBookingStart),
      booking_end_at: fmt(formBookingEnd),
      meal_start_at: fmt(formMealStart),
      meal_end_at: fmt(formMealEnd),
    };
  };

  // ── Save Meal — separate paths for create vs update ─────
  const handleSaveMeal = async () => {
    if (!validateForm()) {
      triggerToast('error', 'Validation Failed', 'Please fix form errors before submitting.');
      return;
    }

    const payload = buildPayload();

    if (editingMeal) {
      // ── UPDATE existing meal ──
      const mealId = editingMeal.meal_id;
      setUpdatingMealIds((prev) => new Set(prev).add(mealId));
      try {
        const updated = await updateMeal(mealId, payload);
        setMeals((prev) =>
          prev.map((m) => (m.meal_id === mealId ? { ...m, ...updated } : m))
        );
        triggerToast('success', 'Meal Updated', `#${mealId} (${formMealType}) updated successfully.`);
        setIsFormDirty(false);
        setIsModalOpen(false);
      } catch {
        triggerToast('error', 'Update Failed', `Could not update meal #${mealId}. Try again.`);
      } finally {
        setUpdatingMealIds((prev) => {
          const next = new Set(prev);
          next.delete(mealId);
          return next;
        });
      }
    } else {
      // ── CREATE new meal ──
      setIsCreating(true);
      try {
        const created = await createMeal(payload);
        setMeals((prev) => [created, ...prev]);
        triggerToast('success', 'Meal Created', `New ${formMealType} for ${formMealDate} has been scheduled.`);
        setIsFormDirty(false);
        setIsModalOpen(false);
      } catch {
        triggerToast('error', 'Create Failed', 'Could not create meal. Try again.');
      } finally {
        setIsCreating(false);
      }
    }
  };

  // ── Delete Meal via API ─────────────────────────────────
  const handleConfirmDeleteMeal = async () => {
    if (!deletingMealId) return;
    setIsDeletingInProgress(true);
    try {
      await deleteMealApi(deletingMealId);
      setMeals((prev) => prev.filter((m) => m.meal_id !== deletingMealId));
      triggerToast('info', 'Meal Deleted', `Meal #${deletingMealId} has been removed.`);
    } catch {
      triggerToast('error', 'Delete Failed', `Could not delete meal #${deletingMealId}. Try again.`);
    } finally {
      setIsDeletingInProgress(false);
      setDeletingMealId(null);
    }
  };

  // Duplicate Meal Schedule for next day
  const handleDuplicateMeal = async (meal: MealRecord) => {
    const currentDate = new Date(meal.meal_date);
    currentDate.setDate(currentDate.getDate() + 1);
    const nextDateStr = currentDate.toISOString().split('T')[0];

    const payload: CreateMealPayload = {
      meal_type: meal.meal_type,
      meal_date: nextDateStr,
      price: Number(meal.price),
      meal_items: meal.meal_items,
      booking_start_at: meal.booking_start_at.replace(meal.meal_date, nextDateStr),
      booking_end_at: meal.booking_end_at.replace(meal.meal_date, nextDateStr),
      meal_start_at: meal.meal_start_at.replace(meal.meal_date, nextDateStr),
      meal_end_at: meal.meal_end_at.replace(meal.meal_date, nextDateStr),
    };

    try {
      const created = await createMeal(payload);
      setMeals((prev) => [created, ...prev]);
      triggerToast('success', 'Schedule Duplicated', `${meal.meal_type} duplicated for ${nextDateStr}.`);
    } catch {
      triggerToast('error', 'Duplicate Failed', 'Could not duplicate meal schedule.');
    }
  };

  // Generate 4 daily meals preset
  const handleGenerateDailyPreset = async () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const targetDate = customDate || todayStr;

    const presets: CreateMealPayload[] = [
      {
        meal_type: 'breakfast',
        meal_date: targetDate,
        price: 45.0,
        meal_items: ['Idli-Vada', 'Sambar', 'Coconut Chutney', 'Filter Coffee'],
        booking_start_at: `${targetDate} 00:00:00`,
        booking_end_at: `${targetDate} 06:30:00`,
        meal_start_at: `${targetDate} 07:30:00`,
        meal_end_at: `${targetDate} 09:30:00`,
      },
      {
        meal_type: 'lunch',
        meal_date: targetDate,
        price: 75.0,
        meal_items: ['Shahi Paneer', 'Dal Makhani', 'Jeera Rice', 'Butter Roti (4 pcs)', 'Curd'],
        booking_start_at: `${targetDate} 00:00:00`,
        booking_end_at: `${targetDate} 11:00:00`,
        meal_start_at: `${targetDate} 12:30:00`,
        meal_end_at: `${targetDate} 14:30:00`,
      },
      {
        meal_type: 'snacks',
        meal_date: targetDate,
        price: 30.0,
        meal_items: ['Veg Cutlet (2 pcs)', 'Green Chutney', 'Masala Chai'],
        booking_start_at: `${targetDate} 08:00:00`,
        booking_end_at: `${targetDate} 16:00:00`,
        meal_start_at: `${targetDate} 17:00:00`,
        meal_end_at: `${targetDate} 18:30:00`,
      },
      {
        meal_type: 'dinner',
        meal_date: targetDate,
        price: 70.0,
        meal_items: ['Mix Veg Curry', 'Yellow Dal', 'Steam Rice', 'Chapati (4 pcs)', 'Kheer'],
        booking_start_at: `${targetDate} 09:00:00`,
        booking_end_at: `${targetDate} 18:00:00`,
        meal_start_at: `${targetDate} 19:30:00`,
        meal_end_at: `${targetDate} 21:30:00`,
      },
    ];

    try {
      const results = await Promise.all(presets.map((p) => createMeal(p)));
      setMeals((prev) => [...results, ...prev]);
      triggerToast(
        'success',
        'Daily Meals Generated',
        `4 meal sessions (Breakfast, Lunch, Snacks, Dinner) created for ${targetDate}.`
      );
    } catch {
      triggerToast('error', 'Generation Failed', 'Could not generate preset meals.');
    }
  };

  // Date Filtering Logic
  const filteredMeals = useMemo(() => {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);

    const startOfNextWeek = new Date(endOfWeek);
    startOfNextWeek.setDate(endOfWeek.getDate() + 1);
    const endOfNextWeek = new Date(startOfNextWeek);
    endOfNextWeek.setDate(startOfNextWeek.getDate() + 6);

    return meals.filter((meal) => {
      if (selectedType !== 'all' && meal.meal_type !== selectedType) return false;

      if (dateFilterMode === 'today' && meal.meal_date !== todayStr) return false;
      if (dateFilterMode === 'tomorrow' && meal.meal_date !== tomorrowStr) return false;
      if (dateFilterMode === 'custom' && customDate && meal.meal_date !== customDate) return false;

      const mDate = new Date(meal.meal_date);
      if (dateFilterMode === 'this_week') {
        if (mDate < startOfWeek || mDate > endOfWeek) return false;
      }
      if (dateFilterMode === 'next_week') {
        if (mDate < startOfNextWeek || mDate > endOfNextWeek) return false;
      }

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const itemsStr = Array.isArray(meal.meal_items)
          ? meal.meal_items.join(' ')
          : JSON.stringify(meal.meal_items ?? '');
        const match =
          meal.meal_id.toString().includes(query) ||
          meal.meal_type.toLowerCase().includes(query) ||
          meal.meal_date.includes(query) ||
          meal.price.toString().includes(query) ||
          itemsStr.toLowerCase().includes(query);
        if (!match) return false;
      }

      return true;
    });
  }, [meals, selectedType, dateFilterMode, customDate, searchQuery]);

  // Group meals by date for schedule calendar view
  const groupedMealsByDate = useMemo(() => {
    const groups: Record<string, MealRecord[]> = {};
    const typeOrder: Record<DbMealType, number> = {
      breakfast: 1,
      lunch: 2,
      snacks: 3,
      dinner: 4,
    };

    const sorted = [...filteredMeals].sort((a, b) => {
      if (a.meal_date !== b.meal_date) {
        return a.meal_date.localeCompare(b.meal_date);
      }
      return typeOrder[a.meal_type] - typeOrder[b.meal_type];
    });

    sorted.forEach((meal) => {
      if (!groups[meal.meal_date]) {
        groups[meal.meal_date] = [];
      }
      groups[meal.meal_date].push(meal);
    });

    return groups;
  }, [filteredMeals]);

  // Calculate Metrics
  const todaysMealsCount = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    return meals.filter((m) => m.meal_date === todayStr).length;
  }, [meals]);

  const openBookingsCount = useMemo(() => {
    return meals.filter((m) => getDerivedMealStatus(m) === 'Booking Open').length;
  }, [meals]);

  const upcomingMealsCount = useMemo(() => {
    return meals.filter((m) => getDerivedMealStatus(m) === 'Upcoming').length;
  }, [meals]);

  const mealsThisWeekCount = useMemo(() => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);

    return meals.filter((m) => {
      const mDate = new Date(m.meal_date);
      return mDate >= startOfWeek && mDate <= endOfWeek;
    }).length;
  }, [meals]);

  // Pricing Overview
  const pricingOverview = useMemo(() => {
    const types: DbMealType[] = ['breakfast', 'lunch', 'snacks', 'dinner'];
    return types.map((type) => {
      const typeMeals = meals.filter((m) => m.meal_type === type);
      if (typeMeals.length === 0) return { type, avgPrice: '0.00', count: 0 };
      const total = typeMeals.reduce((acc, curr) => acc + Number(curr.price), 0);
      return {
        type,
        avgPrice: (total / typeMeals.length).toFixed(2),
        count: typeMeals.length,
      };
    });
  }, [meals]);

  // Status Badge Renderer
  const renderStatusBadge = (status: DerivedMealStatus) => {
    switch (status) {
      case 'Booking Open':
        return (
          <Badge variant="success" size="sm" className="animate-pulse">
            <span className="status-dot status-dot--success" />
            Booking Open
          </Badge>
        );
      case 'Meal In Progress':
        return (
          <Badge variant="primary" size="sm">
            <Utensils className="w-3.5 h-3.5" />
            Serving Now
          </Badge>
        );
      case 'Upcoming':
        return (
          <Badge variant="warning" size="sm">
            <Clock className="w-3.5 h-3.5" />
            Upcoming
          </Badge>
        );
      case 'Booking Closed':
        return (
          <Badge variant="error" size="sm">
            <Lock className="w-3.5 h-3.5" />
            Booking Closed
          </Badge>
        );
      case 'Completed':
        return (
          <Badge variant="secondary" size="sm">
            <Check className="w-3.5 h-3.5" />
            Completed
          </Badge>
        );
    }
  };

  // Icon for meal type — all use blue-600 for consistency
  const getMealTypeIcon = (type: DbMealType) => {
    switch (type) {
      case 'breakfast':
        return <Sun className="w-4 h-4 text-blue-600" />;
      case 'lunch':
        return <Coffee className="w-4 h-4 text-blue-600" />;
      case 'snacks':
        return <Cookie className="w-4 h-4 text-blue-600" />;
      case 'dinner':
        return <Moon className="w-4 h-4 text-blue-600" />;
    }
  };

  // Helper: is a specific meal currently being saved
  const isMealUpdating = (mealId: number) => updatingMealIds.has(mealId);

  // Helper: is the save button busy
  const isSaveBusy = editingMeal ? updatingMealIds.has(editingMeal.meal_id) : isCreating;

  return (
    <AdminShell
      title="Meals & Pricing"
      subtitle="Manage campus mess meal sessions, menus, booking windows, and pricing"
      action={
        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={handleOpenCreateModal}
        >
          Add Meal
        </Button>
      }
    >
      {toast.show && (
        <Toast
          type={toast.type}
          title={toast.title}
          message={toast.message}
          onClose={() => setToast((prev) => ({ ...prev, show: false }))}
        />
      )}

      {isLoading ? (
        <DashboardSkeleton />
      ) : (
        <div className="page-sections">
          {/* KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              title="Today's Meals"
              value={todaysMealsCount}
              subtitle="Sessions scheduled for today"
              icon={<CalendarDays className="w-5 h-5" />}
            />
            <KpiCard
              title="Open for Booking"
              value={openBookingsCount}
              subtitle="Active booking windows"
              icon={<CheckCircle2 className="w-5 h-5" />}
            />
            <KpiCard
              title="Upcoming"
              value={upcomingMealsCount}
              subtitle="Scheduled for later"
              icon={<Clock className="w-5 h-5" />}
            />
            <KpiCard
              title="This Week"
              value={mealsThisWeekCount}
              subtitle="Weekly coverage"
              icon={<Utensils className="w-5 h-5" />}
            />
          </div>

          {/* Pricing Overview */}
          <Card className="overflow-hidden p-0">
            <div className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-200">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg border border-blue-100">
                  <IndianRupee className="w-4 h-4" />
                </div>
                <div>
                  <Typography variant="h5" color="primary">Pricing Overview</Typography>
                  <Typography variant="caption" color="muted">Average prices across meal categories</Typography>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
                onClick={loadMeals}
              >
                Refresh
              </Button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-slate-100">
              {pricingOverview.map((item) => (
                <button
                  key={item.type}
                  onClick={() => setSelectedType(selectedType === item.type ? 'all' : item.type)}
                  className={`p-5 text-left transition-all hover:bg-slate-50 cursor-pointer ${
                    selectedType === item.type ? 'bg-blue-50/80 ring-2 ring-blue-500/30 inset-0' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Typography variant="label" color="muted" className="capitalize flex items-center gap-1.5">
                      {getMealTypeIcon(item.type)} {item.type}
                    </Typography>
                    <Badge variant="secondary" size="sm">
                      {item.count} meals
                    </Badge>
                  </div>
                  <div className="mt-2 flex items-baseline gap-1">
                    <Typography variant="h3" color="primary">₹{item.avgPrice}</Typography>
                    <Typography variant="caption" color="muted">avg</Typography>
                  </div>
                </button>
              ))}
            </div>
          </Card>

          {/* Date Navigation & Controls Toolbar */}
          <Card className="space-y-4">
            {/* Row 1: Date Navigation Presets */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-blue-600" /> Date Range:
                </span>
                {(['all', 'today', 'tomorrow', 'this_week', 'next_week'] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => { setDateFilterMode(mode); setCustomDate(''); }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      dateFilterMode === mode
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {mode === 'all' ? 'All Dates' : mode === 'this_week' ? 'This Week' : mode === 'next_week' ? 'Next Week' : mode.charAt(0).toUpperCase() + mode.slice(1)}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 font-medium hidden sm:inline">Specific Day:</span>
                <Input
                  type="date"
                  value={customDate}
                  onChange={(e) => {
                    setCustomDate(e.target.value);
                    setDateFilterMode(e.target.value ? 'custom' : 'all');
                  }}
                  className="w-40 h-8 text-xs"
                />
                {customDate && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => { setCustomDate(''); setDateFilterMode('all'); }}
                    className="text-xs text-slate-500"
                  >
                    Clear
                  </Button>
                )}
              </div>
            </div>

            {/* Row 2: Search, Meal Type Filter & View Mode Toggle */}
            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
              <div className="flex flex-wrap items-center gap-3 flex-1">
                <div className="w-full sm:w-64">
                  <Search
                    placeholder="Search menu items, date, ID..."
                    value={searchQuery}
                    onChange={(val) => setSearchQuery(val)}
                    onClear={() => setSearchQuery('')}
                  />
                </div>

                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                  {(['all', 'breakfast', 'lunch', 'snacks', 'dinner'] as const).map((t) => {
                    const colorMap: Record<string, string> = {
                      all: 'text-slate-900',
                      breakfast: 'text-amber-800',
                      lunch: 'text-blue-800',
                      snacks: 'text-orange-800',
                      dinner: 'text-purple-800',
                    };
                    return (
                      <button
                        key={t}
                        onClick={() => setSelectedType(t)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                          selectedType === t ? `bg-white ${colorMap[t]} shadow-2xs font-semibold` : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {t === 'all' ? 'All Types' : t.charAt(0).toUpperCase() + t.slice(1)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
                  <button
                    onClick={() => setViewMode('cards')}
                    className={`p-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-all ${
                      viewMode === 'cards' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-500 hover:text-slate-800'
                    }`}
                    title="Grid View"
                  >
                    <LayoutGrid className="w-4 h-4" /> Grid
                  </button>
                  <button
                    onClick={() => setViewMode('table')}
                    className={`p-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-all ${
                      viewMode === 'table' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-500 hover:text-slate-800'
                    }`}
                    title="Table View"
                  >
                    <List className="w-4 h-4" /> Table
                  </button>
                </div>

                <Button
                  variant="outline"
                  size="md"
                  leftIcon={<Sparkles className="w-4 h-4 text-purple-600" />}
                  onClick={handleGenerateDailyPreset}
                  title="Generate 4 standard meals for target date"
                >
                  Generate Daily Meals
                </Button>
              </div>
            </div>
          </Card>

          {/* MAIN SCHEDULE VIEWS */}
          {filteredMeals.length === 0 ? (
            <Card className="p-12 text-center bg-white border border-slate-200">
              <EmptyState
                icon={<Utensils className="w-8 h-8 text-slate-400" />}
                title="No meal sessions found"
                description="No scheduled meals match your current filters."
                action={
                  <Button variant="primary" size="md" leftIcon={<Plus className="w-4 h-4" />} onClick={handleOpenCreateModal}>
                    Schedule a Meal
                  </Button>
                }
              />
            </Card>
          ) : viewMode === 'cards' ? (
            /* ── GRID CARDS VIEW ────────────────────────────── */
            <div className="space-y-8">
              {Object.entries(groupedMealsByDate).map(([dateStr, dayMeals]) => {
                const dateObj = new Date(dateStr + 'T00:00:00');
                const formattedDate = dateObj.toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                });
                const isToday = new Date().toISOString().split('T')[0] === dateStr;

                return (
                  <div key={dateStr} className="space-y-4">
                    {/* Date Header */}
                    <div className="toolbar">
                      <div className="flex items-center gap-3">
                        <Calendar className="w-4 h-4 text-blue-600" />
                        <Typography variant="h5" color="primary">{formattedDate}</Typography>
                        {isToday && (
                          <Badge variant="primary" size="sm">Today</Badge>
                        )}
                      </div>
                      <Typography variant="caption" color="muted" className="font-mono">
                        {dayMeals.length} session{dayMeals.length > 1 ? 's' : ''}
                      </Typography>
                    </div>

                    {/* Responsive Meal Cards Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                      {dayMeals.map((meal) => {
                        const status = getDerivedMealStatus(meal);
                        const items = Array.isArray(meal.meal_items)
                          ? meal.meal_items
                          : meal.meal_items && typeof meal.meal_items === 'object'
                          ? Object.values(meal.meal_items)
                          : [];
                        const updating = isMealUpdating(meal.meal_id);

                        return (
                          <Card
                            key={meal.meal_id}
                            className={`hover:shadow-md transition-all border-slate-200/90 flex flex-col justify-between ${
                              updating ? 'opacity-70 pointer-events-none' : ''
                            }`}
                          >
                            <div>
                              {/* Header & Price */}
                              <div className="p-4 border-b border-slate-100 flex items-start justify-between gap-2 bg-slate-50/50">
                                <div>
                                  <div className="flex items-center gap-1.5">
                                    {getMealTypeIcon(meal.meal_type)}
                                    <h4 className="font-bold text-slate-900 capitalize text-base">
                                      {meal.meal_type}
                                    </h4>
                                  </div>
                                  <span className="text-[11px] text-slate-400">
                                    #{meal.meal_id}
                                  </span>
                                </div>

                                <div className="text-right flex items-center gap-2">
                                  {updating && <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />}
                                  <span className="text-xl font-extrabold text-slate-900">
                                    ₹{Number(meal.price).toFixed(2)}
                                  </span>
                                </div>
                              </div>

                              <div className="p-4 space-y-4">
                                {/* Status Badge */}
                                <div>{renderStatusBadge(status)}</div>

                                {/* Menu Items */}
                                <div className="space-y-1.5">
                                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                                    Menu Items ({items.length})
                                  </span>
                                  <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                                    {items.length > 0 ? (
                                      items.map((item, idx) => (
                                        <span
                                          key={idx}
                                          className="bg-slate-100 text-slate-800 text-xs px-2 py-0.5 rounded-md border border-slate-200 font-medium"
                                        >
                                          {item}
                                        </span>
                                      ))
                                    ) : (
                                      <span className="text-xs text-slate-400 italic">No menu items set</span>
                                    )}
                                  </div>
                                </div>

                                {/* Timing Windows */}
                                <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200/70 text-xs">
                                  <div>
                                    <span className="text-[11px] font-bold text-slate-500 block mb-0.5 flex items-center gap-1">
                                      <Tag className="w-3 h-3 text-purple-600" /> Booking Window
                                    </span>
                                    <span className="font-mono text-slate-700 block text-[11px]">
                                      {meal.booking_start_at.substring(11, 16)} → {meal.booking_end_at.substring(11, 16)}
                                    </span>
                                  </div>

                                  <div className="pt-1.5 border-t border-slate-200/60">
                                    <span className="text-[11px] font-bold text-slate-500 block mb-0.5 flex items-center gap-1">
                                      <Clock className="w-3 h-3 text-blue-600" /> Service Hours
                                    </span>
                                    <span className="font-mono text-slate-900 font-bold block text-[11px]">
                                      {meal.meal_start_at.substring(11, 16)} → {meal.meal_end_at.substring(11, 16)}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Card Footer */}
                            <div className="px-5 py-3 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDuplicateMeal(meal)}
                                leftIcon={<Copy className="w-3.5 h-3.5" />}
                              >
                                Duplicate
                              </Button>

                              <div className="flex items-center gap-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleOpenEditModal(meal)}
                                  leftIcon={<Edit2 className="w-3.5 h-3.5" />}
                                >
                                  Edit
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setDeletingMealId(meal.meal_id)}
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                  leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                                >
                                  Delete
                                </Button>
                              </div>
                            </div>
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* ── TABLE VIEW ─────────────────────────────────── */
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-20">ID</TableHead>
                  <TableHead className="w-32">Type</TableHead>
                  <TableHead className="w-32">Date</TableHead>
                  <TableHead className="w-28">Price (₹)</TableHead>
                  <TableHead className="w-36">Status</TableHead>
                  <TableHead className="min-w-[200px]">Menu Items</TableHead>
                  <TableHead className="w-44">Booking Window</TableHead>
                  <TableHead className="w-40">Service Hours</TableHead>
                  <TableHead className="w-32 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMeals.map((meal) => {
                  const status = getDerivedMealStatus(meal);
                  const items = Array.isArray(meal.meal_items)
                    ? meal.meal_items
                    : meal.meal_items && typeof meal.meal_items === 'object'
                    ? Object.values(meal.meal_items)
                    : [];
                  const updating = isMealUpdating(meal.meal_id);

                  return (
                    <TableRow key={meal.meal_id} className={`hover:bg-slate-50/80 ${updating ? 'opacity-60' : ''}`}>
                      <TableCell className="font-mono text-xs font-bold text-slate-600">
                        <div className="flex items-center gap-1">
                          {updating && <Loader2 className="w-3 h-3 text-blue-500 animate-spin" />}
                          #{meal.meal_id}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="font-semibold capitalize flex items-center gap-1 text-slate-900">
                          {getMealTypeIcon(meal.meal_type)} {meal.meal_type}
                        </span>
                      </TableCell>
                      <TableCell className="font-medium text-slate-900 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {meal.meal_date}
                        </div>
                      </TableCell>
                      <TableCell className="font-bold text-slate-900">
                        ₹{Number(meal.price).toFixed(2)}
                      </TableCell>
                      <TableCell>{renderStatusBadge(status)}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap items-center gap-1 max-w-md">
                          {items.length > 0 ? (
                            items.slice(0, 3).map((item, i) => (
                              <span
                                key={i}
                                className="inline-block bg-slate-100 text-slate-700 text-[11px] font-medium px-2 py-0.5 rounded border border-slate-200 truncate max-w-[120px]"
                              >
                                {item}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-slate-400 italic">—</span>
                          )}
                          {items.length > 3 && (
                            <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                              +{items.length - 3} more
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-xs">
                        <div className="font-mono text-slate-700">
                          {meal.booking_start_at.substring(11, 16)} → {meal.booking_end_at.substring(11, 16)}
                        </div>
                      </TableCell>
                      <TableCell className="text-xs">
                        <div className="font-mono font-bold text-slate-900">
                          {meal.meal_start_at.substring(11, 16)} → {meal.meal_end_at.substring(11, 16)}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenEditModal(meal)}
                            leftIcon={<Edit2 className="w-4 h-4" />}
                            className="p-1.5"
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDuplicateMeal(meal)}
                            leftIcon={<Copy className="w-4 h-4" />}
                            className="p-1.5"
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeletingMealId(meal.meal_id)}
                            leftIcon={<Trash2 className="w-4 h-4" />}
                            className="p-1.5 text-red-600 hover:text-red-700 hover:bg-red-50"
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}

          {/* ADD / EDIT MEAL MODAL */}
          <Modal
            isOpen={isModalOpen}
            onClose={handleAttemptCloseModal}
            title={
              editingMeal ? (
                <span className="flex items-center gap-2">
                  <Edit2 className="w-5 h-5 text-blue-600" /> Edit Meal #{editingMeal.meal_id}
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Plus className="w-5 h-5 text-emerald-600" /> Schedule New Meal
                </span>
              )
            }
            subtitle="Configure meal type, price, menu items, and service windows"
            maxWidth="2xl"
            footer={
              <div className="flex items-center justify-between w-full">
                {isDuplicateMeal ? (
                  <div className="text-xs text-amber-700 flex items-center gap-1 font-semibold">
                    <AlertTriangle className="w-4 h-4 text-amber-600" /> Duplicate entry detected for this date & type
                  </div>
                ) : (
                  <div></div>
                )}
                <div className="flex items-center gap-3">
                  <Button variant="outline" onClick={handleAttemptCloseModal} disabled={isSaveBusy}>
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    onClick={handleSaveMeal}
                    disabled={isSaveBusy}
                    leftIcon={isSaveBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : undefined}
                  >
                    {isSaveBusy
                      ? (editingMeal ? 'Saving...' : 'Creating...')
                      : (editingMeal ? 'Save Changes' : 'Create Meal')
                    }
                  </Button>
                </div>
              </div>
            }
          >
            <div className="space-y-6">
              {/* Duplicate Meal Warning */}
              {isDuplicateMeal && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2.5 text-xs text-amber-800">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Duplicate Warning:</span> A{' '}
                    <strong className="capitalize">{formMealType}</strong> meal on <strong>{formMealDate}</strong> already exists.
                    You may still proceed — multiple sessions of the same type are allowed.
                  </div>
                </div>
              )}

              {/* Validation Errors */}
              {Object.keys(formErrors).length > 0 && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl space-y-1 text-xs text-rose-800">
                  <div className="font-bold flex items-center gap-1.5 text-rose-900">
                    <AlertCircle className="w-4 h-4 text-rose-600" /> Please fix the following:
                  </div>
                  <ul className="list-disc list-inside space-y-0.5 pl-1">
                    {Object.values(formErrors).map((err, idx) => (
                      <li key={idx}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* SECTION 1: MEAL DETAILS */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
                  <ChefHat className="w-4 h-4 text-blue-600" /> Meal Details
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Select
                    label="Meal Type"
                    value={formMealType}
                    onChange={(e) => {
                      setFormMealType(e.target.value as DbMealType);
                      setIsFormDirty(true);
                    }}
                    options={[
                      { value: 'breakfast', label: 'Breakfast' },
                      { value: 'lunch', label: 'Lunch' },
                      { value: 'snacks', label: 'Snacks' },
                      { value: 'dinner', label: 'Dinner' },
                    ]}
                  />

                  <Input
                    label="Date"
                    type="date"
                    value={formMealDate}
                    onChange={(e) => {
                      setFormMealDate(e.target.value);
                      setIsFormDirty(true);
                    }}
                  />

                  <Input
                    label="Price (₹)"
                    type="number"
                    step="0.50"
                    min="0"
                    value={formPrice}
                    onChange={(e) => {
                      setFormPrice(e.target.value);
                      setIsFormDirty(true);
                    }}
                    leftIcon={<IndianRupee className="w-4 h-4" />}
                  />
                </div>
              </div>

              {/* SECTION 2: MENU ITEMS */}
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Tag className="w-4 h-4 text-purple-600" /> Menu Items
                  </h4>
                  <button
                    type="button"
                    onClick={() => setJsonMode(!jsonMode)}
                    className="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    {jsonMode ? 'Switch to Editor' : 'Switch to JSON'}
                  </button>
                </div>

                {!jsonMode ? (
                  <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Add menu item (e.g. Paneer Butter Masala)"
                        value={itemInput}
                        onChange={(e) => setItemInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddItemChip();
                          }
                        }}
                      />
                      <Button variant="secondary" onClick={handleAddItemChip} type="button">
                        + Add
                      </Button>
                    </div>

                    <div className="space-y-2 pt-1">
                      {formItemsList.length === 0 ? (
                        <div className="text-xs text-slate-400 italic py-2 text-center bg-white rounded-lg border border-dashed border-slate-200">
                          No menu items added yet. Type an item above and click Add.
                        </div>
                      ) : (
                        formItemsList.map((item, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between gap-2 bg-white p-2.5 rounded-lg border border-slate-200 shadow-2xs"
                          >
                            <span className="font-mono text-xs text-slate-400 w-5">
                              {index + 1}.
                            </span>
                            <input
                              type="text"
                              value={item}
                              onChange={(e) => handleEditItemInline(index, e.target.value)}
                              className="flex-1 text-xs font-medium text-slate-800 bg-transparent focus:outline-none focus:ring-1 focus:ring-blue-500 rounded px-1.5 py-0.5"
                            />
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleMoveItemUp(index)}
                                disabled={index === 0}
                                className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                                title="Move Up"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMoveItemDown(index)}
                                disabled={index === formItemsList.length - 1}
                                className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                                title="Move Down"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveItemChip(index)}
                                className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer ml-1"
                                title="Remove"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                ) : (
                  <div>
                    <textarea
                      rows={5}
                      value={formItemsText}
                      onChange={(e) => {
                        setFormItemsText(e.target.value);
                        setIsFormDirty(true);
                      }}
                      className="w-full font-mono text-xs p-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      placeholder='["Paneer", "Jeera Rice", "Dal"]'
                    />
                    <p className="text-[11px] text-slate-500 mt-1">Must be a valid JSON array.</p>
                  </div>
                )}
              </div>

              {/* SECTION 3: BOOKING WINDOW */}
              <div className="space-y-3">
                <div className="border-b border-slate-200 pb-1.5">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-purple-600" /> Booking Window
                  </h4>
                  <p className="text-[11px] text-slate-500">When students can book this meal</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Booking Opens"
                    type="datetime-local"
                    value={formBookingStart}
                    onChange={(e) => {
                      setFormBookingStart(e.target.value);
                      setIsFormDirty(true);
                    }}
                  />
                  <Input
                    label="Booking Closes"
                    type="datetime-local"
                    value={formBookingEnd}
                    onChange={(e) => {
                      setFormBookingEnd(e.target.value);
                      setIsFormDirty(true);
                    }}
                  />
                </div>
              </div>

              {/* SECTION 4: SERVICE HOURS */}
              <div className="space-y-3">
                <div className="border-b border-slate-200 pb-1.5">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Utensils className="w-4 h-4 text-emerald-600" /> Service Hours
                  </h4>
                  <p className="text-[11px] text-slate-500">When the mess hall serves this meal</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Service Start"
                    type="datetime-local"
                    value={formMealStart}
                    onChange={(e) => {
                      setFormMealStart(e.target.value);
                      setIsFormDirty(true);
                    }}
                  />
                  <Input
                    label="Service End"
                    type="datetime-local"
                    value={formMealEnd}
                    onChange={(e) => {
                      setFormMealEnd(e.target.value);
                      setIsFormDirty(true);
                    }}
                  />
                </div>
              </div>
            </div>
          </Modal>

          {/* DELETE CONFIRMATION DIALOG */}
          <Modal
            isOpen={deletingMealId !== null}
            onClose={() => !isDeletingInProgress && setDeletingMealId(null)}
            title={
              <span className="flex items-center gap-2 text-rose-600">
                <AlertCircle className="w-5 h-5" /> Delete Meal
              </span>
            }
            maxWidth="sm"
            footer={
              <div className="flex items-center justify-end gap-3">
                <Button variant="outline" onClick={() => setDeletingMealId(null)} disabled={isDeletingInProgress}>
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  onClick={handleConfirmDeleteMeal}
                  disabled={isDeletingInProgress}
                  leftIcon={isDeletingInProgress ? <Loader2 className="w-4 h-4 animate-spin" /> : undefined}
                >
                  {isDeletingInProgress ? 'Deleting...' : 'Delete Meal'}
                </Button>
              </div>
            }
          >
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to delete <strong>Meal #{deletingMealId}</strong>? This action cannot be undone.
            </p>
          </Modal>

          {/* UNSAVED CHANGES CONFIRMATION DIALOG */}
          <Modal
            isOpen={showUnsavedConfirm}
            onClose={() => setShowUnsavedConfirm(false)}
            title={
              <span className="flex items-center gap-2 text-amber-600">
                <AlertTriangle className="w-5 h-5" /> Discard Changes?
              </span>
            }
            maxWidth="sm"
            footer={
              <div className="flex items-center justify-end gap-3">
                <Button variant="outline" onClick={() => setShowUnsavedConfirm(false)}>
                  Continue Editing
                </Button>
                <Button
                  variant="danger"
                  onClick={() => {
                    setShowUnsavedConfirm(false);
                    setIsModalOpen(false);
                    setIsFormDirty(false);
                  }}
                >
                  Discard
                </Button>
              </div>
            }
          >
            <p className="text-xs text-slate-600 leading-relaxed">
              You have unsaved changes. If you close now, your edits will be lost.
            </p>
          </Modal>
        </div>
      )}
    </AdminShell>
  );
}
