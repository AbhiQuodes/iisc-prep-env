/**
 * @file src/components/common/GlobalStateWrapper.tsx
 * @description Client Component to safely run hooks that require window/browser context.
 */

'use client';

import React from 'react';
import Navbar from '@/components/common/Navbar';
import { useSyncEngine } from '@/hooks/useSyncEngine';

export default function GlobalStateWrapper({ children }: { children: React.ReactNode }) {
  const { isOnline, pendingSyncCount } = useSyncEngine();
  
  return (
    <>
      {children}
    </>
  );
}