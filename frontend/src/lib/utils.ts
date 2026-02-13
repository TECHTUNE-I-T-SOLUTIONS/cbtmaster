import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Safely format a date to a locale date string (Feb 12, 2024 format)
 * Handles ISO 8601 format from API: "2024-01-01T10:00:00.000Z"
 * And SQL datetime format: "2024-01-01 10:00:00.0000000"
 */
export function formatDate(dateInput: string | Date | null | undefined): string {
  // Log input for debugging
  const isFirstCall = !sessionStorage.getItem('dateDebugLogged')
  if (isFirstCall && dateInput) {
    // console.log('📅 formatDate - Input type:', typeof dateInput)
    // console.log('📅 formatDate - Input value:', dateInput)
    // console.log('📅 formatDate - Input raw:', JSON.stringify(dateInput))
    sessionStorage.setItem('dateDebugLogged', 'true')
  }
  
  if (!dateInput) return 'N/A'
  
  try {
    let date: Date
    
    if (typeof dateInput === 'string') {
      const sanitized = dateInput.trim()
      // console.log('📅 Sanitized input:', sanitized)
      
      // Try direct parsing first - handles ISO 8601 format
      date = new Date(sanitized)
      // console.log('📅 After direct parse - isValid:', !isNaN(date.getTime()), 'date:', date)
      
      // If that fails, try SQL datetime format
      if (isNaN(date.getTime())) {
        // Match SQL format: YYYY-MM-DD HH:mm:ss with optional milliseconds
        const sqlMatch = sanitized.match(/^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2}):(\d{2})/)
        // console.log('📅 SQL regex match:', sqlMatch)
        
        if (sqlMatch) {
          const [, year, month, day, hour, minute, second] = sqlMatch
          // Parse as UTC to match server datetime
          const isoString = `${year}-${month}-${day}T${hour}:${minute}:${second}Z`
          // console.log('📅 Converting to ISO:', isoString)
          date = new Date(isoString)
          // console.log('📅 After SQL parse - isValid:', !isNaN(date.getTime()), 'date:', date)
        } else {
          console.warn('⚠️ Failed to match any date format:', sanitized)
          return 'N/A'
        }
      }
    } else if (dateInput instanceof Date) {
      date = dateInput
    } else {
      console.warn('⚠️ Invalid date input type:', typeof dateInput)
      return 'N/A'
    }
    
    // Final validation
    if (isNaN(date.getTime())) {
      console.warn('⚠️ Final validation failed for:', dateInput)
      return 'N/A'
    }
    
    const formatted = new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date)
    
    // console.log('✅ formatDate result:', formatted)
    return formatted
  } catch (e) {
    console.error('❌ formatDate exception:', e, 'input:', dateInput)
    return 'N/A'
  }
}

/**
 * Safely format a date to a locale string with time (Feb 12, 2024 10:30 AM format)
 * Handles ISO 8601 format from API: "2024-01-01T10:00:00.000Z"
 * And SQL datetime format: "2024-01-01 10:00:00.0000000"
 */
export function formatDateTime(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return 'N/A'
  
  try {
    let date: Date
    
    if (typeof dateInput === 'string') {
      const sanitized = dateInput.trim()
      
      // Try direct parsing first - handles ISO 8601 format
      date = new Date(sanitized)
      
      // If that fails, try SQL datetime format
      if (isNaN(date.getTime())) {
        const sqlMatch = sanitized.match(/^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2}):(\d{2})/)
        if (sqlMatch) {
          const [, year, month, day, hour, minute, second] = sqlMatch
          // Parse as UTC to match server datetime
          date = new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}Z`)
        } else {
          return 'N/A'
        }
      }
    } else if (dateInput instanceof Date) {
      date = dateInput
    } else {
      return 'N/A'
    }
    
    if (isNaN(date.getTime())) {
      return 'N/A'
    }
    
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date)
  } catch (e) {
    return 'N/A'
  }
}

/**
 * Safely format a date to time only (10:30 AM format)
 * Handles ISO 8601 format from API: "2024-01-01T10:00:00.000Z"
 * And SQL datetime format: "2024-01-01 10:00:00.0000000"
 */
export function formatTime(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return 'N/A'
  
  try {
    let date: Date
    
    if (typeof dateInput === 'string') {
      const sanitized = dateInput.trim()
      
      // Try direct parsing first - handles ISO 8601 format
      date = new Date(sanitized)
      
      // If that fails, try SQL datetime format
      if (isNaN(date.getTime())) {
        const sqlMatch = sanitized.match(/^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2}):(\d{2})/)
        if (sqlMatch) {
          const [, year, month, day, hour, minute, second] = sqlMatch
          // Parse as UTC to match server datetime
          date = new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}Z`)
        } else {
          return 'N/A'
        }
      }
    } else if (dateInput instanceof Date) {
      date = dateInput
    } else {
      return 'N/A'
    }
    
    if (isNaN(date.getTime())) {
      return 'N/A'
    }
    
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date)
  } catch (e) {
    return 'N/A'
  }
}
