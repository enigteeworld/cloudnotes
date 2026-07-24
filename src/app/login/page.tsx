import { Suspense } from 'react'
import { AuthForm } from '@/components/auth/AuthForm'
import { Feather } from 'lucide-react'

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
      <div className="mb-8 flex items-center gap-2">
        <div className="w-10 h-10 bg-gray-900 rounded-xl flex items-center justify-center">
          <Feather className="text-white" size={22} />
        </div>

        <span className="text-2xl font-bold text-gray-900 tracking-tight">
          CloudNotes
        </span>
      </div>

      <Suspense fallback={null}>
        <AuthForm />
      </Suspense>
    </div>
  )
}