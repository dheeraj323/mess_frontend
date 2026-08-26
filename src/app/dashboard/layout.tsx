'use client';

import React, { useEffect, useRef } from 'react';
import { useUser } from '@clerk/nextjs';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isLoaded, isSignedIn, user } = useUser();
  const hasSyncedRef = useRef(false);

  // Function to transfer user data from frontend to backend every time dashboard opens after login
  const transferDataToBackend = async (userData: Record<string, unknown>) => {
    try {
      const response = await fetch('/api/sync-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        console.error('Failed to transfer user data to backend:', response.statusText);
        return;
      }

      const result = await response.json();
      console.log('User data successfully transferred to backend:', result);
    } catch (error) {
      console.error('Error transferring user data to backend:', error);
    }
  };

  useEffect(() => {
    if (isLoaded && isSignedIn && user && !hasSyncedRef.current) {
      hasSyncedRef.current = true;

      const payload = {
        clerkId: user.id,
        fullName: user.fullName || `${user.firstName || ''} ${user.lastName || ''}`.trim(),
        email: user.primaryEmailAddress?.emailAddress || '',
        rollNumber: user.unsafeMetadata?.rollNumber || '',
        roomNumber: user.unsafeMetadata?.roomNumber || '',
        phoneNumber: user.unsafeMetadata?.phoneNumber || user.primaryPhoneNumber?.phoneNumber || '',
        imageUrl: user.imageUrl || '',
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      };

      transferDataToBackend(payload);
    }
  }, [isLoaded, isSignedIn, user]);

  return <>{children}</>;
}
