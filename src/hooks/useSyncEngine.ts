/**
 * @file src/hooks/useSyncEngine.ts
 * @description Background engine that monitors network status and safely flushes
 * the local IndexedDB sync queue to the remote MongoDB API endpoint.
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { db } from '@/lib/indexeddb-config';

export function useSyncEngine() {
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(0);

  // Initialize online status and count on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsOnline(navigator.onLine);
    }
    
    const updateQueueCount = async () => {
      if (db) {
        const count = await db.syncQueue.count();
        setPendingSyncCount(count);
      }
    };
    
    updateQueueCount();
    
    // Set up an interval to constantly check the queue size for the UI badge
    const interval = setInterval(updateQueueCount, 3000);
    return () => clearInterval(interval);
  }, []);

  // Handle browser network event listeners
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      triggerSync(); // Auto-sync when connection is restored
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const triggerSync = useCallback(async () => {
    if (!isOnline || isSyncing || !db) return;

    try {
      setIsSyncing(true);

      // Fetch the oldest 50 items from the queue to prevent payload bloat
      const queueItems = await db.syncQueue.orderBy('timestamp').limit(50).toArray();

      if (queueItems.length === 0) {
        setIsSyncing(false);
        return;
      }

      // Send batch to the Next.js API route connecting to MongoDB
      const response = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ batch: queueItems })
      });

      if (!response.ok) {
        throw new Error('Network response rejected the sync payload.');
      }

      // If successful, safely clear those specific items from the local queue
      const idsToDelete = queueItems.map(item => item.id!);
      await db.syncQueue.bulkDelete(idsToDelete);

      const remainingCount = await db.syncQueue.count();
      setPendingSyncCount(remainingCount);

      // Recursively process the rest of the queue if items remain
      if (remainingCount > 0) {
        triggerSync();
      }

    } catch (error) {
      console.error('Background sync failed. Data remains safe in IndexedDB.', error);
    } finally {
      setIsSyncing(false);
    }
  }, [isOnline, isSyncing]);

  return {
    isOnline,
    isSyncing,
    pendingSyncCount,
    triggerSync
  };
}