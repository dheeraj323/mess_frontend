'use client';

import React, { useState } from 'react';
import { AdminShell } from '@/components/shells/AdminShell';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Toast } from '@/components/ui/Toast';
import { ChefHat, Save, Clock, DollarSign, Sparkles } from 'lucide-react';

export default function AdminMealsPage() {
  const [showToast, setShowToast] = useState(false);

  // Breakfast State
  const [breakfastPrice, setBreakfastPrice] = useState('45');
  const [breakfastCutoff, setBreakfastCutoff] = useState('2');

  // Lunch State
  const [lunchPrice, setLunchPrice] = useState('75');
  const [lunchCutoff, setLunchCutoff] = useState('2');

  // Dinner State
  const [dinnerPrice, setDinnerPrice] = useState('70');
  const [dinnerCutoff, setDinnerCutoff] = useState('2');

  const handleSave = () => {
    setShowToast(true);
    setTimeout(() => setShowToast(false), 4000);
  };

  return (
    <AdminShell
      title="Meals & Pricing Configuration"
      subtitle="Edit session pass pricing and booking cutoff deadlines for Breakfast, Lunch & Dinner"
    >
      {showToast && (
        <Toast
          type="success"
          title="Meal Configuration Saved"
          message="Updated meal prices and booking cutoff windows across all campus mess stations."
          onClose={() => setShowToast(false)}
        />
      )}

      <div className="space-y-6">
        {/* Breakfast Config */}
        <Card className="border-t-4 border-t-[#d97706]">
          <CardHeader
            title="Breakfast Session Configuration"
            subtitle="Session timing: 07:30 AM - 09:30 AM"
            action={<ChefHat className="w-5 h-5 text-[#d97706]" />}
          />
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <Input
              label="Breakfast Pass Fee (₹)"
              type="number"
              value={breakfastPrice}
              onChange={(e) => setBreakfastPrice(e.target.value)}
              leftIcon={<DollarSign className="w-4 h-4" />}
            />
            <Select
              label="Booking Cutoff Window"
              value={breakfastCutoff}
              onChange={(e) => setBreakfastCutoff(e.target.value)}
              options={[
                { value: '1', label: '1 Hour prior to session start' },
                { value: '2', label: '2 Hours prior to session start (Default)' },
                { value: '3', label: '3 Hours prior to session start' },
              ]}
            />
          </CardContent>
        </Card>

        {/* Lunch Config */}
        <Card className="border-t-4 border-t-[#4f46e5]">
          <CardHeader
            title="Lunch Session Configuration"
            subtitle="Session timing: 12:30 PM - 02:30 PM"
            action={<ChefHat className="w-5 h-5 text-[#4f46e5]" />}
          />
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <Input
              label="Lunch Pass Fee (₹)"
              type="number"
              value={lunchPrice}
              onChange={(e) => setLunchPrice(e.target.value)}
              leftIcon={<DollarSign className="w-4 h-4" />}
            />
            <Select
              label="Booking Cutoff Window"
              value={lunchCutoff}
              onChange={(e) => setLunchCutoff(e.target.value)}
              options={[
                { value: '1', label: '1 Hour prior to session start' },
                { value: '2', label: '2 Hours prior to session start (Default)' },
                { value: '3', label: '3 Hours prior to session start' },
              ]}
            />
          </CardContent>
        </Card>

        {/* Dinner Config */}
        <Card className="border-t-4 border-t-[#006c49]">
          <CardHeader
            title="Dinner Session Configuration"
            subtitle="Session timing: 07:30 PM - 09:30 PM"
            action={<ChefHat className="w-5 h-5 text-[#006c49]" />}
          />
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <Input
              label="Dinner Pass Fee (₹)"
              type="number"
              value={dinnerPrice}
              onChange={(e) => setDinnerPrice(e.target.value)}
              leftIcon={<DollarSign className="w-4 h-4" />}
            />
            <Select
              label="Booking Cutoff Window"
              value={dinnerCutoff}
              onChange={(e) => setDinnerCutoff(e.target.value)}
              options={[
                { value: '1', label: '1 Hour prior to session start' },
                { value: '2', label: '2 Hours prior to session start (Default)' },
                { value: '3', label: '3 Hours prior to session start' },
              ]}
            />
          </CardContent>
        </Card>

        {/* Save Action Footer */}
        <div className="flex justify-end">
          <Button
            variant="primary"
            size="lg"
            leftIcon={<Save className="w-4 h-4" />}
            onClick={handleSave}
          >
            Save All Meal Configurations
          </Button>
        </div>
      </div>
    </AdminShell>
  );
}
