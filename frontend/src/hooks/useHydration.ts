import { useEffect, useState } from 'react'

/**
 * Hook to ensure Zustand store is hydrated from localStorage before rendering
 * Prevents flashing of empty state when page loads
 */
export const useHydration = () => {
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    setIsHydrated(true)
  }, [])

  return isHydrated
}
