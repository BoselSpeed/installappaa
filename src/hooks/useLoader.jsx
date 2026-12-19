import { useState, useEffect, useRef } from 'react';

// Wraps a boolean loading flag with two guards:
// 1. Appearance delay (default 200ms) — sub-200ms loads never flash a
//    spinner/skeleton.
// 2. A separate error state — a failed load replaces the loader with an
//    error UI instead of leaving the spinner spinning forever.
//
// Consumers keep owning `loading`; this hook derives `showLoader` and owns
// `error`. Call setError when the load fails, then branch on error before
// showLoader.
export const useLoader = ({ loading, delayMs = 200 } = {}) => {
  const [error, setError] = useState(null);
  const [showLoader, setShowLoader] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (loading) {
      timerRef.current = setTimeout(() => setShowLoader(true), delayMs);
    } else {
      setShowLoader(false);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [loading, delayMs]);

  return { showLoader, error, setError };
};
