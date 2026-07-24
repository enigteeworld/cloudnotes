import { FileText, Plus } from 'lucide-react'

interface EmptyStateProps {
  onCreate: () => void
}

export function EmptyState({ onCreate }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
        <FileText className="text-gray-400" size={28} />
      </div>
      <h3 className="text-lg font-semibold text-gray-700 mb-1">No notes yet</h3>
      <p className="text-gray-500 mb-6 max-w-sm">Create your first note to get started. Your ideas, organized.</p>
      <button
        onClick={onCreate}
        className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors font-medium"
      >
        <Plus size={18} />
        Create Note
      </button>
    </div>
  )
}