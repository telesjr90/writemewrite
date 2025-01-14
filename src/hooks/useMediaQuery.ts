import { useCallback, useEffect, useState } from 'react';

/**
 * Custom hook for handling media queries in a React component.
 *
 * @param query - The media query string to evaluate
 * @returns boolean indicating if the media query matches
 *
 * @example
 * ```tsx
 * const isMobile = useMediaQuery('(max-width: 576px)');
 * ```
 */
export function useMediaQuery(query: string): boolean {
  // Initialize with the current match state
  const getMatches = useCallback(() => {
    // Check if window is defined (for SSR)
    if (typeof window !== 'undefined') {
      return window.matchMedia(query).matches;
    }
    return false;
  }, [query]);

  const [matches, setMatches] = useState(getMatches());

  useEffect(() => {
    const mediaQuery = window.matchMedia(query);

    // Handle the initial state
    setMatches(mediaQuery.matches);

    // Create event listener function
    const listener = (event: MediaQueryListEvent) => {
      setMatches(event.matches);
    };

    // Add the listener to begin watching for changes
    mediaQuery.addEventListener('change', listener);

    // Clean up
    return () => {
      mediaQuery.removeEventListener('change', listener);
    };
  }, [query, getMatches]);

  return matches;
}
