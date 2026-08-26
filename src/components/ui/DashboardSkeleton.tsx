import React from 'react';

export function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans animate-pulse">
      {/* Header Skeleton */}
      <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200 shadow-xs">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-slate-200 rounded-lg shrink-0" />
            <div className="space-y-1.5">
              <div className="w-24 h-4 bg-slate-200 rounded-md" />
              <div className="w-16 h-3 bg-slate-100 rounded-md" />
            </div>
          </div>
          <div className="hidden md:flex items-center gap-3">
            <div className="w-20 h-4 bg-slate-200 rounded-md" />
            <div className="w-20 h-4 bg-slate-200 rounded-md" />
            <div className="w-20 h-4 bg-slate-200 rounded-md" />
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-slate-200 rounded-full" />
          </div>
        </div>
      </header>

      {/* Main Content Skeleton */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Top Banner Skeleton */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="w-36 h-4 bg-slate-200 rounded-md" />
              <div className="w-48 h-6 bg-slate-300 rounded-md" />
            </div>
            <div className="w-24 h-8 bg-slate-200 rounded-lg" />
          </div>
          <div className="grid sm:grid-cols-3 gap-4 pt-2">
            <div className="h-16 bg-slate-100 rounded-lg" />
            <div className="h-16 bg-slate-100 rounded-lg" />
            <div className="h-16 bg-slate-100 rounded-lg" />
          </div>
        </div>

        {/* Content Section Skeleton */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 shadow-xs">
            <div className="w-32 h-5 bg-slate-200 rounded-md mb-4" />
            <div className="h-12 bg-slate-100 rounded-lg" />
            <div className="h-12 bg-slate-100 rounded-lg" />
            <div className="h-12 bg-slate-100 rounded-lg" />
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 shadow-xs">
            <div className="w-32 h-5 bg-slate-200 rounded-md mb-4" />
            <div className="h-12 bg-slate-100 rounded-lg" />
            <div className="h-12 bg-slate-100 rounded-lg" />
            <div className="h-12 bg-slate-100 rounded-lg" />
          </div>
        </div>
      </main>
    </div>
  );
}

export default DashboardSkeleton;
