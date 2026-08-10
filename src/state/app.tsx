import React, { createContext, useContext, useEffect, useState } from 'react'
import { v4 as uuidv4 } from 'uuid'

type User = { id: string; name: string; email: string } | null

export type Scene = { id: string; title: string; description: string }
export type Character = { id: string; name: string; description: string }
export type Project = {
  id: string
  title: string
  description?: string
  createdAt: string
  updatedAt: string
  script: string
  characters: Character[]
  scenes: Scene[]
  versions: Array<{ id: string; createdAt: string; snapshot: any }>
}

type AppState = {
  user: User
  projects: Project[]
  notifications: { id: string; message: string; type?: 'info' | 'success' | 'error' }[]
  createProject: (p: Partial<Project>) => Project
  updateProject: (id: string, patch: Partial<Project>) => void
  deleteProject: (id: string) => void
  duplicateProject: (id: string) => Project | null
  addNotification: (msg: string, type?: 'info'|'success'|'error') => void
  logout: () => void
}

const initial = {
  user: { id: 'user-1', name: 'Demo User', email: 'demo@example.com' },
  projects: [] as Project[],
  notifications: [] as any[],
}

const AppContext = createContext<AppState | undefined>(undefined)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>(() => {
    try {
      const raw = localStorage.getItem('sf_user')
      return raw ? JSON.parse(raw) : initial.user
    } catch { return initial.user }
  })

  const [projects, setProjects] = useState<Project[]>(() => {
    try {
      const raw = localStorage.getItem('sf_projects')
      return raw ? JSON.parse(raw) : []
    } catch { return [] }
  })

  const [notifications, setNotifications] = useState<any[]>([])

  useEffect(() => {
    localStorage.setItem('sf_user', JSON.stringify(user))
  }, [user])

  useEffect(() => {
    localStorage.setItem('sf_projects', JSON.stringify(projects))
  }, [projects])

  function addNotification(message: string, type: 'info'|'success'|'error' = 'info'){
    const id = uuidv4()
    setNotifications(n => [...n, { id, message, type }])
    setTimeout(() => {
      setNotifications(n => n.filter(x => x.id !== id))
    }, 4000)
  }

  function createProject(p: Partial<Project>) {
    const now = new Date().toISOString()
    const project: Project = {
      id: uuidv4(),
      title: p.title || 'Untitled Project',
      description: p.description || '',
      createdAt: now,
      updatedAt: now,
      script: p.script || '',
      characters: p.characters || [],
      scenes: p.scenes || [],
      versions: p.versions || [],
    }
    setProjects(s => [project, ...s])
    addNotification('Project created', 'success')
    return project
  }

  function updateProject(id: string, patch: Partial<Project>) {
    setProjects(s => s.map(p => p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p))
    addNotification('Project saved', 'success')
  }

  function deleteProject(id: string) {
    setProjects(s => s.filter(p => p.id !== id))
    addNotification('Project deleted', 'info')
  }

  function duplicateProject(id: string) {
    const src = projects.find(p => p.id === id)
    if (!src) return null
    const copy = { ...src, id: uuidv4(), title: src.title + ' (Copy)', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
    setProjects(s => [copy, ...s])
    addNotification('Project duplicated', 'success')
    return copy
  }

  function logout(){
    setUser(null)
    addNotification('Signed out', 'info')
  }

  const value: AppState = {
    user,
    projects,
    notifications,
    createProject,
    updateProject,
    deleteProject,
    duplicateProject,
    addNotification,
    logout,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(){
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
