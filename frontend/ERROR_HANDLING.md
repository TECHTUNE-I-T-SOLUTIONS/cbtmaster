# Error Handling System Documentation

## Overview

This application includes a comprehensive error handling system with:
- **ErrorBoundary Component**: React 18 error boundary for catching component rendering errors
- **Global Error Handler**: Catches unhandled promise rejections and global errors
- **Error Pages**: Custom 404 and 500 error pages
- **Error Logger**: Centralized error logging utility

---

## Components & Files

### 1. ErrorBoundary Component (`src/components/ErrorBoundary.tsx`)

A React error boundary that catches errors in the component tree.

**Features:**
- Displays user-friendly error message
- Shows stack trace in development mode only
- Provides "Return to Home" and "Reload Page" buttons
- Logs errors to console

**Usage:**
```tsx
import { ErrorBoundary } from '@/components/ErrorBoundary'

export function App() {
  return (
    <ErrorBoundary>
      <YourAppContent />
    </ErrorBoundary>
  )
}
```

**How it worked:**
- Already integrated into routes configuration in `src/routes/index.tsx`
- Wraps the entire RouterProvider

---

### 2. Error Pages

#### NotFoundPage (404) - `src/pages/public/NotFoundPage.tsx`

Displayed when user navigates to non-existent routes.

**Features:**
- Large 404 display
- Helpful navigation options (Dashboard, Browse Exams, Go Back)
- Support contact information
- Responsive design

**Route:**
Catches all undefined routes via `path: '*'` in router configuration

#### ErrorPage (500) - `src/pages/public/ErrorPage.tsx`

Generic error page for runtime errors.

**Properties:**
```tsx
interface ErrorPageProps {
  statusCode?: number      // Default: 500
  title?: string           // Default: "Server Error"
  message?: string         // Default: helpful message
  error?: Error | string   // Optional error details
}
```

**Usage:**
```tsx
// In route configuration
{
  path: '/dashboard',
  element: <StudentDashboard />,
  errorElement: <ErrorPage statusCode={500} />,
}
```

---

### 3. Global Error Handler Hook (`src/hooks/useErrorHandler.ts`)

Handles unhandled promise rejections and global JavaScript errors.

**Usage:**
```tsx
import { useErrorHandler } from '@/hooks/useErrorHandler'

function MyComponent() {
  const { throwError, logError } = useErrorHandler()

  // Throw a custom error
  const handleError = () => {
    throwError('Something went wrong', 500)
  }

  // Log an error
  const handleAsyncError = async () => {
    try {
      await fetchData()
    } catch (error) {
      logError(error, 'FetchData')
    }
  }

  return <button onClick={handleError}>Trigger Error</button>
}
```

**Features:**
- Catches unhandled promise rejections
- Catches global JavaScript errors
- Shows toast notification on error
- Prevents default error handling to avoid double notifications

---

### 4. Error Logger Service (`src/hooks/useErrorHandler.ts`)

Centralized error logging utility.

**Usage:**
```tsx
import { errorLogger } from '@/hooks/useErrorHandler'

// Log an error
errorLogger.log('User signup failed', error)

// Log info
errorLogger.info('User logged in', { userId: 123 })

// Log warning
errorLogger.warn('High memory usage detected')
```

**Default Behavior:**
- Logs to console in development mode
- Includes timestamp, message, error details, URL, and user agent
- Ready for integration with logging services (Sentry, LogRocket, etc.)

---

## Error Handling Flow

### 1. Component Rendering Errors
```
Component Error → ErrorBoundary catches → Shows error page → User can reload or go home
```

### 2. Unhandled Promise Rejections
```
API call fails (unhandled) → useErrorHandler catches → Shows toast → Logs error
```

### 3. Global JavaScript Errors
```
Runtime error → useErrorHandler catches → Shows notification → Logs error
```

### 4. Route Not Found
```
Unknown route → Router → NotFoundPage → User navigation options
```

---

## Integration Points

### Routes Configuration (`src/routes/index.tsx`)

All routes include `errorElement` properties:

```tsx
{
  path: '/dashboard',
  element: <StudentDashboard />,
  errorElement: <ErrorPage statusCode={500} />,
}
```

The entire router is wrapped with ErrorBoundary:

```tsx
export const AppRouter = () => {
  return (
    <ErrorBoundary>
      <RouterProvider router={router} />
    </ErrorBoundary>
  )
}
```

### App Entry Point (`src/App.tsx`)

Global error handler is initialized:

```tsx
function AppContent() {
  // Initialize global error handling
  useErrorHandler()

  return (
    <>
      <AppRouter />
      <Toaster position="top-right" richColors />
    </>
  )
}
```

---

## API Error Handling

### Axios Interceptor (`src/services/api.ts`)

API errors are automatically handled:

```tsx
// Response interceptor handles:
- 401 (Unauthorized): Redirect to login
- 403 (Forbidden): Show permission error toast
- Other errors: Show generic error toast
```

### Component Usage

```tsx
const [error, setError] = useState<string | null>(null)

useEffect(() => {
  try {
    const res = await studentAPI.getSubjects()
    // ... handle success
  } catch (err) {
    console.error('Error fetching subjects:', err)
    setError('Failed to load subjects')
  }
}, [])

return error ? <div className="text-destructive">{error}</div> : null
```

---

## Best Practices

### 1. Always Use Try-Catch for Async/Await
```tsx
❌ DON'T:
useEffect(() => {
  const res = await api.get('/data')  // Error not caught!
}, [])

✅ DO:
useEffect(() => {
  try {
    const res = await api.get('/data')
  } catch (err) {
    setError('Failed to load data')
  }
}, [])
```

### 2. Show Loading and Error States
```tsx
✅ DO:
{isLoading ? (
  <div>Loading...</div>
) : error ? (
  <div className="text-destructive">{error}</div>
) : (
  <YourContent />
)}
```

### 3. Use Error Logger for Debugging
```tsx
✅ DO:
import { errorLogger } from '@/hooks/useErrorHandler'

try {
  // risky operation
} catch (err) {
  errorLogger.log('Operation failed', err)
  toast.error('Operation failed')
}
```

### 4. Provide Specific Error Messages
```tsx
❌ DON'T:
setError('Error')

✅ DO:
setError('Failed to load exam details. Please try again.')
```

---

## Development vs Production

### Development Mode
- Shows full stack traces in ErrorBoundary
- Logs all errors to console
- Shows error details in error pages

### Production Mode
- Shows user-friendly messages only
- Hides technical details
- Stack traces logged to console (not visible to users)
- Ready for integration with error tracking services

---

## Integration with Error Tracking Services

To integrate with services like Sentry or LogRocket, update `src/hooks/useErrorHandler.ts`:

```tsx
export const errorLogger = {
  log: (message: string, error?: Error | string) => {
    // ... existing code ...

    // Add service integration:
    if (process.env.VITE_SENTRY_DSN) {
      Sentry.captureException(error, {
        tags: { context: message }
      })
    }
  },
}
```

---

## Common Error Scenarios & Solutions

### Scenario 1: React Hooks Error
**Error:** "Rendered more hooks than during the previous render"

**Solution:** 
- Ensure all hooks are called before early returns
- Don't call hooks conditionally
- Example fix in Dashboard.tsx:
```tsx
// ❌ WRONG:
if (!isHydrated) return <Loading />
useEffect(...) // Hook called after return!

// ✅ CORRECT:
useEffect(...) // Hook called first
if (!isHydrated) return <Loading /> // Return after hooks
```

### Scenario 2: Unhandled Promise Rejection
**Error:** "Uncaught (in promise)"

**Solution:**
- The global error handler catches these automatically
- Shows toast notification to user
- Error logged for debugging

### Scenario 3: Network Request Fails
**Error:** API call throws error

**Solution:**
```tsx
try {
  const res = await api.get('/endpoint')
  setData(res.data)
} catch (error) {
  setError('Network error. Please check your connection.')
  errorLogger.log('Network request failed', error)
}
```

### Scenario 4: Component Crashes
**Error:** Component rendering error

**Solution:**
- ErrorBoundary catches it automatically
- Shows error page with reload option
- No white screen of death

---

## Testing Error Scenarios

### Test ErrorBoundary
```tsx
export function TestErrorComponent() {
  throw new Error('Test error for ErrorBoundary')
}

// Add to routes to test
{
  path: '/test-error',
  element: <TestErrorComponent />,
}
```

### Test NotFoundPage
```
Navigate to: http://localhost:5173/nonexistent-page
```

### Test Global Error Handler
```tsx
// In console:
Promise.reject('Test rejection')
throw new Error('Test error')
```

---

## Support

For issues or questions about error handling:
1. Check the console (F12) for detailed error messages
2. Review stack traces in development mode
3. Contact support with error ID from error pages
4. Check error logs in production monitoring service

---

**Last Updated:** February 2026
**Version:** 1.0
