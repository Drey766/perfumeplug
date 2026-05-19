import { useState, useEffect } from "react";

// useDebounce — delays updating a value until the user stops changing it.
// Usage: const debouncedSearch = useDebounce(searchInput, 400);
// Only fires a Supabase query when debouncedSearch changes, not on every keystroke.
// This prevents N database requests for an N-character search term.
export function useDebounce<T>(value: T, delay: number = 400): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    // Set a timer to update the debounced value after `delay` ms
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Cancel the timer if the value changes before delay ms passes.
    // This is the key — only the LAST change after a pause gets through.
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
