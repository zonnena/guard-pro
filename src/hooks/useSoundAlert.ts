"use client";

import { useState, useCallback, useRef, useEffect } from "react";

const STORAGE_KEY = "guardpro-sound-alerts";

export function useSoundAlert() {
  const [enabled, setEnabled] = useState(true);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Initialize from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored !== null) {
        setEnabled(JSON.parse(stored));
      }
    } catch {
      // Ignore localStorage errors (SSR, private browsing, etc.)
    }
  }, []);

  const getAudioContext = useCallback(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContext();
    }
    return audioCtxRef.current;
  }, []);

  const playAlert = useCallback(() => {
    if (!enabled) return;

    const ctx = getAudioContext();

    // Resume context if suspended (browser autoplay policy)
    if (ctx.state === "suspended") {
      ctx.resume();
    }

    const beepDuration = 0.15; // 150ms
    const gapDuration = 0.1; // 100ms
    const frequency = 800; // Hz

    for (let i = 0; i < 3; i++) {
      const startTime = ctx.currentTime + i * (beepDuration + gapDuration);

      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, startTime);

      gainNode.gain.setValueAtTime(0.3, startTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + beepDuration);

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.start(startTime);
      oscillator.stop(startTime + beepDuration);
    }
  }, [enabled, getAudioContext]);

  const toggle = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore localStorage errors
      }
      return next;
    });
  }, []);

  return { enabled, toggle, playAlert };
}
