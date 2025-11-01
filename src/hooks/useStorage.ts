import { useState, useEffect } from 'react';
import { storage } from '../services/storage';
import type { UserProgress, UserStats, UserPreferences } from '../types';

export function useProgress() {
  const [progress, setProgress] = useState<Map<string, UserProgress>>(new Map());

  useEffect(() => {
    setProgress(storage.getProgress());

    // Listen to storage changes to keep progress in sync
    const handleStorageChange = () => {
      setProgress(storage.getProgress());
    };

    window.addEventListener('revisit-storage-change', handleStorageChange);
    
    return () => {
      window.removeEventListener('revisit-storage-change', handleStorageChange);
    };
  }, []);

  const updateProgress = (questionId: string, update: Partial<UserProgress>) => {
    storage.updateProgress(questionId, update);
    setProgress(storage.getProgress());
  };

  return { progress, updateProgress };
}

export function useStats() {
  const [stats, setStats] = useState<UserStats>(storage.getStats());

  // Listen to storage changes to keep stats in sync
  useEffect(() => {
    const handleStorageChange = () => {
      setStats(storage.getStats());
    };

    // Listen to custom storage event
    window.addEventListener('revisit-storage-change', handleStorageChange);
    
    return () => {
      window.removeEventListener('revisit-storage-change', handleStorageChange);
    };
  }, []);

  const updateStats = (update: Partial<UserStats>) => {
    const newStats = { ...stats, ...update };
    storage.saveStats(newStats);
    setStats(newStats);
  };

  const addXP = (amount: number) => {
    const newXP = stats.xp + amount;
    const newLevel = Math.floor(newXP / 100) + 1;
    updateStats({ xp: newXP, level: newLevel });
  };

  return { stats, updateStats, addXP };
}

export function usePreferences() {
  const [preferences, setPreferences] = useState<UserPreferences>(
    storage.getPreferences()
  );

  useEffect(() => {
    // Listen to storage changes to keep preferences in sync
    const handleStorageChange = () => {
      setPreferences(storage.getPreferences());
    };

    window.addEventListener('revisit-storage-change', handleStorageChange);
    
    return () => {
      window.removeEventListener('revisit-storage-change', handleStorageChange);
    };
  }, []);

  const updatePreferences = (update: Partial<UserPreferences>) => {
    const newPrefs = { ...preferences, ...update };
    storage.savePreferences(newPrefs);
    setPreferences(newPrefs);
  };

  return { preferences, updatePreferences };
}
