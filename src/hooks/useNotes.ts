'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Note } from '@/lib/types'
import { useAuth } from './useAuth'

function sortNotes(notes: Note[]): Note[] {
  return [...notes].sort((a, b) => {
    if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1
    return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
  })
}

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [savingStatus, setSavingStatus] = useState<'idle' | 'saving' | 'saved'>('idle')
  const supabase = createClient()
  const { user } = useAuth()
 const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null)
 
  const fetchNotes = useCallback(async () => {
    if (!user) return
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .eq('user_id', user.id)
        .order('is_pinned', { ascending: false })
        .order('updated_at', { ascending: false })

      if (error) throw error
      setNotes(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch notes')
    } finally {
      setLoading(false)
    }
  }, [supabase, user])

  useEffect(() => {
    if (!user) return
    fetchNotes()

    const channel = supabase
      .channel('notes_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notes', filter: `user_id=eq.${user.id}` },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setNotes((prev) => sortNotes([payload.new as Note, ...prev]))
          } else if (payload.eventType === 'UPDATE') {
            setNotes((prev) =>
              sortNotes(prev.map((n) => (n.id === payload.new.id ? (payload.new as Note) : n)))
            )
          } else if (payload.eventType === 'DELETE') {
            setNotes((prev) => prev.filter((n) => n.id !== payload.old.id))
          }
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [supabase, user, fetchNotes])

  const createNote = async () => {
    if (!user) return
    try {
      const { error } = await supabase
        .from('notes')
        .insert([{ user_id: user.id, title: '', content: '', is_pinned: false }])
      if (error) throw error
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create note')
    }
  }

  const updateNote = async (id: string, updates: Partial<Note>, immediate = false) => {
    if (!user) return
    try {
      setSavingStatus('saving')
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current)

      setNotes((prev) =>
        sortNotes(prev.map((n) => (n.id === id ? { ...n, ...updates } : n)))
      )

      const save = async () => {
        const { error } = await supabase
          .from('notes')
          .update({ ...updates, updated_at: new Date().toISOString() })
          .eq('id', id)
          .eq('user_id', user.id)
        if (error) {
          setError(error.message)
          setSavingStatus('idle')
          return
        }
        setSavingStatus('saved')
        setTimeout(() => setSavingStatus('idle'), 2000)
      }

      if (immediate) await save()
      else saveTimeoutRef.current = setTimeout(save, 500)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update note')
      setSavingStatus('idle')
    }
  }

  const deleteNote = async (id: string) => {
    if (!user) return
    try {
      setNotes((prev) => prev.filter((n) => n.id !== id))
      const { error } = await supabase.from('notes').delete().eq('id', id).eq('user_id', user.id)
      if (error) throw error
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete note')
      fetchNotes()
    }
  }

  const togglePin = async (id: string, isPinned: boolean) => {
    await updateNote(id, { is_pinned: !isPinned }, true)
  }

  const filtered = notes.filter(
    (n) =>
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return {
    pinnedNotes: filtered.filter((n) => n.is_pinned),
    unpinnedNotes: filtered.filter((n) => !n.is_pinned),
    loading,
    error,
    savingStatus,
    searchQuery,
    setSearchQuery,
    createNote,
    updateNote,
    deleteNote,
    togglePin,
  }
}