'use client'

import { Note } from '@/lib/types'
import { Pin, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

interface NoteCardProps {
  note: Note
  onUpdate: (id: string, updates: Partial<Note>) => void
  onDelete: (id: string) => void
  onTogglePin: (id: string, isPinned: boolean) => void
}

export function NoteCard({
  note,
  onUpdate,
  onDelete,
  onTogglePin,
}: NoteCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  // Local state keeps typing completely smooth
  const [title, setTitle] = useState(note.title)
  const [content, setContent] = useState(note.content)

  // Track whether this component is currently being edited
  const isEditingRef = useRef(false)

  // Separate debounce timers for title and content
  const titleTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const contentTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Sync external note changes when we're NOT actively editing
  useEffect(() => {
    if (!isEditingRef.current) {
      setTitle(note.title)
      setContent(note.content)
    }
  }, [note.title, note.content])

  const handleTitleChange = (value: string) => {
    isEditingRef.current = true
    setTitle(value)

    if (titleTimeoutRef.current) {
      clearTimeout(titleTimeoutRef.current)
    }

    titleTimeoutRef.current = setTimeout(() => {
      onUpdate(note.id, { title: value })
      isEditingRef.current = false
    }, 1000)
  }

  const handleContentChange = (value: string) => {
    isEditingRef.current = true
    setContent(value)

    if (contentTimeoutRef.current) {
      clearTimeout(contentTimeoutRef.current)
    }

    contentTimeoutRef.current = setTimeout(() => {
      onUpdate(note.id, { content: value })
      isEditingRef.current = false
    }, 1000)
  }

  // Save immediately when leaving the title
  const handleTitleBlur = () => {
    if (titleTimeoutRef.current) {
      clearTimeout(titleTimeoutRef.current)
    }

    if (title !== note.title) {
      onUpdate(note.id, { title })
    }

    isEditingRef.current = false
  }

  // Save immediately when leaving the content
  const handleContentBlur = () => {
    if (contentTimeoutRef.current) {
      clearTimeout(contentTimeoutRef.current)
    }

    if (content !== note.content) {
      onUpdate(note.id, { content })
    }

    isEditingRef.current = false
    setIsExpanded(false)
  }

  // Clean up timers when component unmounts
  useEffect(() => {
    return () => {
      if (titleTimeoutRef.current) {
        clearTimeout(titleTimeoutRef.current)
      }

      if (contentTimeoutRef.current) {
        clearTimeout(contentTimeoutRef.current)
      }
    }
  }, [])

  return (
    <div className="group relative flex flex-col gap-2 rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-all duration-200 hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <input
          type="text"
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          onFocus={() => {
            isEditingRef.current = true
          }}
          onBlur={handleTitleBlur}
          placeholder="Note title"
          className="w-full bg-transparent text-lg font-semibold text-gray-800 outline-none placeholder:text-gray-400"
        />

        <div className="flex items-center gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
          <button
            onClick={() => onTogglePin(note.id, note.is_pinned)}
            className={`rounded-lg p-1.5 transition-colors ${
              note.is_pinned
                ? 'bg-amber-50 text-amber-500'
                : 'text-gray-400 hover:bg-amber-50 hover:text-amber-500'
            }`}
          >
            <Pin
              size={16}
              className={note.is_pinned ? 'fill-current' : ''}
            />
          </button>

          <button
            onClick={() => onDelete(note.id)}
            className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <textarea
        value={content}
        onChange={(e) => handleContentChange(e.target.value)}
        onFocus={() => {
          isEditingRef.current = true
          setIsExpanded(true)
        }}
        onBlur={handleContentBlur}
        placeholder="Start typing..."
        rows={isExpanded ? 8 : 3}
        className="w-full resize-none bg-transparent leading-relaxed text-gray-600 outline-none placeholder:text-gray-400"
      />

      <div className="mt-1 text-xs text-gray-400">
        {new Date(note.updated_at).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })}
      </div>
    </div>
  )
}