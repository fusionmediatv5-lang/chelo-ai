import React, { useEffect, useMemo, useState } from 'react'
import { useParams, Link, Routes, Route, useNavigate } from 'react-router-dom'
import { useApp, Project } from '../state/app'

function WorkspaceNav({ project }: { project: Project }){
  return (
    <nav className="flex gap-2 flex-wrap">
      <Link to="script" className="px-2 py-1 bg-white rounded">Script</Link>
      <Link to="characters" className="px-2 py-1 bg-white rounded">Characters</Link>
      <Link to="scenes" className="px-2 py-1 bg-white rounded">Scenes</Link>
      <Link to="storyboard" className="px-2 py-1 bg-white rounded">Storyboard</Link>
      <Link to="generate" className="px-2 py-1 bg-white rounded">Generate</Link>
      <Link to="timeline" className="px-2 py-1 bg-white rounded">Timeline</Link>
      <Link to="exports" className="px-2 py-1 bg-white rounded">Exports</Link>
      <Link to="versions" className="px-2 py-1 bg-white rounded">Versions</Link>
      <Link to="settings" className="px-2 py-1 bg-white rounded">Settings</Link>
      <Link to="integrations" className="px-2 py-1 bg-white rounded">Integrations</Link>
    </nav>
  )
}

function ScriptEditor({ project, onSave }: { project: Project; onSave: (patch: Partial<Project>) => void }){
  const [text, setText] = useState(project.script)
  useEffect(() => setText(project.script), [project.script])

  useEffect(() => {
    const id = setTimeout(() => onSave({ script: text }), 700)
    return () => clearTimeout(id)
  }, [text])

  return (
    <div>
      <h3 className="font-semibold mb-2">Script Editor</h3>
      <textarea value={text} onChange={e => setText(e.target.value)} className="w-full h-64 border rounded p-2" />

      <AIWriter text={text} onInsert={(t) => setText(s => s + '\n' + t)} />
    </div>
  )
}

function AIWriter({ text, onInsert }: { text: string; onInsert: (t: string) => void }){
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState('')
  function generate(){
    setLoading(true)
    setResult('')
    setTimeout(() => {
      const generated = 'AI suggestion: Continue the scene with a surprising reveal.'
      setResult(generated)
      setLoading(false)
    }, 1400)
  }
  return (
    <div className="mt-4">
      <div className="flex items-center gap-2">
        <button onClick={generate} className="px-3 py-1 bg-indigo-600 text-white rounded">AI Assist</button>
        {loading && <span>Generating...</span>}
      </div>
      {result && (
        <div className="mt-2 p-3 bg-white rounded">
          <div className="text-sm text-gray-700">{result}</div>
          <div className="mt-2 flex gap-2">
            <button onClick={() => onInsert(result)} className="px-2 py-1 bg-green-600 text-white rounded">Insert</button>
          </div>
        </div>
      )}
    </div>
  )
}

function CharactersView({ project, onSave }: { project: Project; onSave: (patch: Partial<Project>) => void }){
  const [name, setName] = useState('')
  function add(){
    const ch = { id: crypto.randomUUID(), name, description: '' }
    onSave({ characters: [ch, ...project.characters] })
    setName('')
  }
  function remove(id: string){
    onSave({ characters: project.characters.filter(c => c.id !== id) })
  }
  return (
    <div>
      <h3 className="font-semibold">Characters</h3>
      <div className="mt-3 flex gap-2">
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Name" className="border p-2 rounded flex-1" />
        <button onClick={add} className="px-3 py-1 bg-blue-600 text-white rounded">Add</button>
      </div>

      <ul className="mt-3">
        {project.characters.map(c => (
          <li key={c.id} className="p-2 bg-white rounded mb-2 flex justify-between items-center">
            <div>
              <div className="font-medium">{c.name}</div>
              <div className="text-sm text-gray-600">{c.description}</div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => remove(c.id)} className="text-red-600">Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ScenesView({ project, onSave }: { project: Project; onSave: (patch: Partial<Project>) => void }){
  const [title, setTitle] = useState('')
  function add(){
    const s = { id: crypto.randomUUID(), title: title || 'Untitled Scene', description: '' }
    onSave({ scenes: [s, ...project.scenes] })
    setTitle('')
  }
  function remove(id: string){
    onSave({ scenes: project.scenes.filter(s => s.id !== id) })
  }
  function move(id: string, dir: -1|1){
    const idx = project.scenes.findIndex(s => s.id === id)
    if (idx === -1) return
    const arr = [...project.scenes]
    const [item] = arr.splice(idx,1)
    arr.splice(idx + dir, 0, item)
    onSave({ scenes: arr })
  }
  return (
    <div>
      <h3 className="font-semibold">Scenes</h3>
      <div className="mt-3 flex gap-2">
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Scene title" className="border p-2 rounded flex-1" />
        <button onClick={add} className="px-3 py-1 bg-blue-600 text-white rounded">Add</button>
      </div>

      <ul className="mt-3">
        {project.scenes.map((s, i) => (
          <li key={s.id} className="p-2 bg-white rounded mb-2 flex justify-between items-center">
            <div>
              <div className="font-medium">{s.title}</div>
              <div className="text-sm text-gray-600">{s.description}</div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => move(s.id, -1)} disabled={i===0} className="px-2">↑</button>
              <button onClick={() => move(s.id, 1)} disabled={i===project.scenes.length-1} className="px-2">↓</button>
              <button onClick={() => remove(s.id)} className="text-red-600">Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function StoryboardView({ project }: { project: Project }){
  return (
    <div>
      <h3 className="font-semibold">Storyboard</h3>
      <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {project.scenes.map(s => (
          <div key={s.id} className="bg-white rounded p-3">
            <div className="h-24 bg-gray-100 flex items-center justify-center text-sm">Image</div>
            <div className="mt-2 font-medium">{s.title}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function GenerateView({ project, onSave }: { project: Project; onSave: (patch: Partial<Project>) => void }){
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState<'idle'|'running'|'done'>('idle')
  function startVideo(){
    setStatus('running')
    setProgress(0)
    const iv = setInterval(() => {
      setProgress(p => {
        if (p >= 100){
          clearInterval(iv)
          setStatus('done')
          return 100
        }
        return p + Math.floor(Math.random()*15)
      })
    }, 500)
  }
  return (
    <div>
      <h3 className="font-semibold">Generate Video</h3>
      <p className="text-sm text-gray-600">Mock generation: will simulate rendering a storyboard to video.</p>
      <div className="mt-3">
        <button onClick={startVideo} className="px-3 py-1 bg-pink-600 text-white rounded">Start Generation</button>
      </div>
      {status !== 'idle' && (
        <div className="mt-4 bg-white p-3 rounded">
          <div className="w-full bg-gray-200 h-3 rounded overflow-hidden">
            <div className="bg-pink-600 h-3" style={{ width: `${progress}%` }}></div>
          </div>
          <div className="mt-2 text-sm">{status === 'running' ? `Rendering... ${progress}%` : 'Render complete — video available in Exports.'}</div>
        </div>
      )}
    </div>
  )
}

function TimelineView({ project }: { project: Project }){
  return (
    <div>
      <h3 className="font-semibold">Timeline</h3>
      <div className="mt-3 p-3 bg-white rounded">Simple timeline view (mock). Scenes in order:</div>
      <ol className="mt-3 space-y-2">
        {project.scenes.map(s => <li key={s.id} className="bg-white p-2 rounded">{s.title}</li>)}
      </ol>
    </div>
  )
}

function ExportsView({ project }: { project: Project }){
  const [exporting, setExporting] = useState(false)
  const [link, setLink] = useState<string| null>(null)
  function doExport(){
    setExporting(true)
    setLink(null)
    setTimeout(() => {
      setExporting(false)
      setLink('https://example.com/mock-video.mp4')
    }, 1400)
  }
  return (
    <div>
      <h3 className="font-semibold">Exports</h3>
      <div className="mt-3">
        <button onClick={doExport} className="px-3 py-1 bg-green-600 text-white rounded">Export MP4</button>
      </div>
      {exporting && <div className="mt-3">Preparing export...</div>}
      {link && <div className="mt-3"><a href={link} className="text-blue-600">Download mock video</a></div>}
    </div>
  )
}

function VersionsView({ project, onSave }: { project: Project; onSave: (patch: Partial<Project>) => void }){
  function saveVersion(){
    const v = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), snapshot: project }
    onSave({ versions: [v, ...project.versions] })
  }
  function restore(id: string){
    const v = project.versions.find(x => x.id === id)
    if (v){
      onSave({ ...v.snapshot })
    }
  }
  return (
    <div>
      <h3 className="font-semibold">Versions</h3>
      <div className="mt-3 flex gap-2">
        <button onClick={saveVersion} className="px-3 py-1 bg-blue-600 text-white rounded">Save version</button>
      </div>
      <ul className="mt-3">
        {project.versions.map(v => (
          <li key={v.id} className="bg-white p-2 rounded mb-2 flex justify-between items-center">
            <div>{new Date(v.createdAt).toLocaleString()}</div>
            <div className="flex gap-2">
              <button onClick={() => restore(v.id)} className="px-2 py-1">Restore</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function ProjectWorkspace(){
  const { projectId } = useParams()
  const { projects, updateProject, deleteProject, addNotification } = useApp()
  const nav = useNavigate()
  const project = useMemo(() => projects.find(p => p.id === projectId), [projects, projectId])

  useEffect(() => {
    if (!project){
      // redirect to dashboard
    }
  }, [project])

  if (!project) return <div>Project not found</div>

  function onSave(patch: Partial<Project>){
    updateProject(project.id, patch)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold">{project.title}</h2>
          <div className="text-sm text-gray-600">Updated {new Date(project.updatedAt).toLocaleString()}</div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { deleteProject(project.id); nav('/') }} className="text-red-600">Delete</button>
          <button onClick={() => addNotification('Saved manually', 'success')} className="px-3 py-1 bg-slate-600 text-white rounded">Save</button>
        </div>
      </div>

      <WorkspaceNav project={project} />

      <div className="mt-4">
        <Routes>
          <Route path="/" element={<ScriptEditor project={project} onSave={onSave} />} />
          <Route path="script" element={<ScriptEditor project={project} onSave={onSave} />} />
          <Route path="characters" element={<CharactersView project={project} onSave={onSave} />} />
          <Route path="scenes" element={<ScenesView project={project} onSave={onSave} />} />
          <Route path="storyboard" element={<StoryboardView project={project} />} />
          <Route path="generate" element={<GenerateView project={project} onSave={onSave} />} />
          <Route path="timeline" element={<TimelineView project={project} />} />
          <Route path="exports" element={<ExportsView project={project} />} />
          <Route path="versions" element={<VersionsView project={project} onSave={onSave} />} />
          <Route path="settings" element={<div>Project Settings (mock)</div>} />
          <Route path="integrations" element={<div>Integrations (mock)</div>} />
        </Routes>
      </div>
    </div>
  )
}
