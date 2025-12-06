import { useEffect, useState } from 'react'
import { useAuthStore } from '@/store/auth'
import { AppRoutes } from '@/routes'

function App() {
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    const unsubscribe = useAuthStore.persist.onFinishHydration(() => {
      setIsHydrated(true)
    })
    
    if (useAuthStore.persist.hasHydrated()) {
      setIsHydrated(true)
    }

    return unsubscribe
  }, [])

  if (!isHydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-900 border-t-transparent dark:border-zinc-50"></div>
          <p className="mt-4 text-zinc-500 dark:text-zinc-400">Carregando...</p>
        </div>
      </div>
    )
  }

  return <AppRoutes />
}

export default App
