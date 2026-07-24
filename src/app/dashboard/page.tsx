'use client'

import { Header } from '@/components/layout/Header'
import { SearchBar } from '@/components/notes/SearchBar'
import { NoteCard } from '@/components/notes/NoteCard'
import { NoteSkeleton } from '@/components/notes/NoteSkeleton'
import { EmptyState } from '@/components/notes/EmptyState'
import { useNotes } from '@/hooks/useNotes'
import { Plus, AlertCircle } from 'lucide-react'

export default function Dashboard() {
  const {
    pinnedNotes,
    unpinnedNotes,
    loading,
    error,
    savingStatus,
    searchQuery,
    setSearchQuery,
    createNote,
    updateNote,
    deleteNote,
    togglePin,
  } = useNotes()

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => <NoteSkeleton key={i} />)}
          </div>
        </main>
      </div>
    )
  }

  const hasNotes = pinnedNotes.length > 0 || unpinnedNotes.length > 0

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <SearchBar value={searchQuery} onChange={setSearchQuery} />

          <div className="flex items-center gap-3">
            {savingStatus !== 'idle' && (
              <span className={`text-sm font-medium ${savingStatus === 'saving' ? 'text-amber-600' : 'text-green-600'}`}>
                {savingStatus === 'saving' ? 'Saving...' : 'Saved'}
              </span>
            )}
            <button
              onClick={createNote}
              className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors font-medium shadow-sm"
            >
              <Plus size={18} />
              New Note
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-600">
            <AlertCircle size={18} />
            <span className="text-sm">{error}</span>
          </div>
        )}

        {!hasNotes && !searchQuery ? (
          <EmptyState onCreate={createNote} />
        ) : (
          <div className="space-y-8">
            {pinnedNotes.length > 0 && (
              <section>
                <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Pinned</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {pinnedNotes.map((note) => (
                    <NoteCard key={note.id} note={note} onUpdate={updateNote} onDelete={deleteNote} onTogglePin={togglePin} />
                  ))}
                </div>
              </section>
            )}

            {unpinnedNotes.length > 0 && (
              <section>
                {pinnedNotes.length > 0 && <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Others</h2>}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {unpinnedNotes.map((note) => (
                    <NoteCard key={note.id} note={note} onUpdate={updateNote} onDelete={deleteNote} onTogglePin={togglePin} />
                  ))}
                </div>
              </section>
            )}

            {searchQuery && pinnedNotes.length === 0 && unpinnedNotes.length === 0 && (
              <div className="text-center py-20">
                <p className="text-gray-500">No notes found matching &quot;{searchQuery}&quot;</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}