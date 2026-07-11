import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Share2, AlertTriangle, CheckCircle2, Plus, X } from 'lucide-react'
import { detectDeadlock } from '../algorithms/rag'

const EXAMPLES = {
  deadlock: {
    processes: 2, resources: 2,
    edges: [
      { from: 'P0', type: 'request', to: 'R0' },
      { from: 'R0', type: 'allocation', to: 'P1' },
      { from: 'P1', type: 'request', to: 'R0' },
      { from: 'P1', type: 'request', to: 'R1' },
      { from: 'R1', type: 'allocation', to: 'P0' },
    ],
  },
  safe: {
    processes: 3, resources: 2,
    edges: [
      { from: 'P0', type: 'request', to: 'R0' },
      { from: 'P0', type: 'request', to: 'R1' },
      { from: 'R0', type: 'allocation', to: 'P1' },
      { from: 'R0', type: 'allocation', to: 'P2' },
      { from: 'R1', type: 'allocation', to: 'P0' },
    ],
  },
  selfloop: {
    processes: 1, resources: 1,
    edges: [
      { from: 'P0', type: 'request', to: 'R0' },
      { from: 'R0', type: 'allocation', to: 'P0' },
    ],
  },
}

const P_COLORS = ['#3b82f6','#ec4899','#8b5cf6','#10b981','#f59e0b','#06b6d4']
const R_COLORS = ['#8b5cf6','#3b82f6','#ec4899','#10b981','#f59e0b','#06b6d4']

export default function RAGPage() {
  const navigate = useNavigate()
  const [processes, setProcesses] = useState(2)
  const [resources, setResources] = useState(2)
  const [edges, setEdges] = useState(EXAMPLES.deadlock.edges.map(e => ({...e})))
  const [result, setResult] = useState(null)

  const loadExample = (key) => {
    const ex = EXAMPLES[key]
    setProcesses(ex.processes); setResources(ex.resources)
    setEdges(ex.edges.map(e => ({...e})))
    setTimeout(() => {
      const res = detectDeadlock(ex.processes, ex.resources, ex.edges)
      setResult(res)
    }, 50)
  }

  const handleCheck = () => {
    const res = detectDeadlock(processes, resources, edges)
    setResult(res)
  }

  const addEdge = () => setEdges([...edges, { from: 'P0', type: 'request', to: 'R0' }])
  const updateEdge = (idx, field, val) => setEdges(edges.map((e, i) => i === idx ? {...e, [field]: val} : e))
  const removeEdge = (idx) => setEdges(edges.filter((_, i) => i !== idx))

  const W = 600, H = 320, r = 26

  const positions = useMemo(() => {
    const pos = {}
    const margin = 50, uh = H - margin * 2
    for (let j = 0; j < resources; j++)
      pos[`R${j}`] = { x: margin + 100, y: margin + (j + 0.5) * uh / Math.max(resources, 2) }
    for (let i = 0; i < processes; i++)
      pos[`P${i}`] = { x: W - margin - 100, y: margin + (i + 0.5) * uh / Math.max(processes, 2) }
    return pos
  }, [processes, resources])

  const deadlocked = new Set(result?.deadlocked ? [...(result.deadlockedProcesses||[]), ...(result.deadlockedResources||[])] : [])

  const edgePath = (from, to) => {
    const f = positions[from], t = positions[to]
    if (!f || !t) return ''
    const dx = t.x - f.x, dy = t.y - f.y
    const d = Math.sqrt(dx*dx + dy*dy) || 1
    const ux = dx/d, uy = dy/d
    return `M${f.x + ux*r} ${f.y + uy*r} L${t.x - ux*(r+8)} ${t.y - uy*(r+8)}`
  }

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/')} className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
          <ArrowLeft size={20} className="text-slate-600" />
        </button>
        <h1 className="text-xl font-bold text-slate-800">RAG Algorithm — Deadlock Detection</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* ===== MAIN (3/4) ===== */}
        <div className="lg:col-span-3 space-y-5">
          {/* Sliders */}
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <div className="flex justify-between text-sm text-slate-500 mb-1.5">
                  <span>Processes</span>
                  <span className="font-mono font-semibold text-violet-600">{processes}</span>
                </div>
                <input type="range" min="1" max="8" value={processes}
                  onChange={(e) => { setProcesses(Number(e.target.value)); setResult(null) }}
                  className="w-full accent-violet-500 h-1.5 bg-slate-200 rounded-full appearance-none cursor-pointer" />
              </div>
              <div>
                <div className="flex justify-between text-sm text-slate-500 mb-1.5">
                  <span>Resources</span>
                  <span className="font-mono font-semibold text-violet-600">{resources}</span>
                </div>
                <input type="range" min="1" max="6" value={resources}
                  onChange={(e) => { setResources(Number(e.target.value)); setResult(null) }}
                  className="w-full accent-violet-500 h-1.5 bg-slate-200 rounded-full appearance-none cursor-pointer" />
              </div>
            </div>
          </div>

          {/* Edges table */}
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-sm font-semibold text-slate-700 mb-3">Edges</div>
            <div className="space-y-1.5 max-h-48 overflow-y-auto mb-2">
              {edges.map((e, idx) => (
                <div key={idx} className="flex items-center gap-1.5 text-xs">
                  <select value={e.from} onChange={v => updateEdge(idx, 'from', v.target.value)}
                    className="border border-slate-200 rounded px-1.5 py-1.5 text-xs font-mono bg-white outline-none focus:border-violet-400 w-16">
                    {(e.type === 'request'
                      ? Array.from({length: processes}, (_, i) => `P${i}`)
                      : Array.from({length: resources}, (_, j) => `R${j}`)
                    ).map(o => <option key={o}>{o}</option>)}
                  </select>
                  <button onClick={() => updateEdge(idx, 'type', 'request')}
                    className={`px-2 py-1.5 rounded text-[10px] font-medium ${e.type === 'request' ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-400'}`}>Req</button>
                  <button onClick={() => updateEdge(idx, 'type', 'allocation')}
                    className={`px-2 py-1.5 rounded text-[10px] font-medium ${e.type === 'allocation' ? 'bg-cyan-100 text-cyan-700' : 'bg-slate-100 text-slate-400'}`}>Alloc</button>
                  <select value={e.to} onChange={v => updateEdge(idx, 'to', v.target.value)}
                    className="border border-slate-200 rounded px-1.5 py-1.5 text-xs font-mono bg-white outline-none focus:border-violet-400 w-16">
                    {(e.type === 'request'
                      ? Array.from({length: resources}, (_, j) => `R${j}`)
                      : Array.from({length: processes}, (_, i) => `P${i}`)
                    ).map(o => <option key={o}>{o}</option>)}
                  </select>
                  <button onClick={() => removeEdge(idx)} className="p-1.5 hover:bg-red-50 rounded text-slate-400 hover:text-red-500"><X size={13} /></button>
                </div>
              ))}
            </div>
            <button onClick={addEdge}
              className="w-full border border-dashed border-slate-300 rounded-lg py-2 text-xs text-slate-400 hover:text-slate-600 hover:border-slate-400 flex items-center justify-center gap-1">
              <Plus size={13} /> Add Edge
            </button>
          </div>

          {/* Check button */}
          <button onClick={handleCheck}
            className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-xl text-sm font-semibold transition-colors flex items-center gap-2 shadow-sm">
            <Share2 size={16} /> Check for Deadlock
          </button>

          {/* SVG Graph */}
          <div className="bg-white border border-slate-200 rounded-xl p-3 overflow-x-auto">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" style={{maxHeight: 320}}>
              <defs>
                <marker id="ar-req" markerWidth="7" markerHeight="5" refX="7" refY="2.5" orient="auto">
                  <polygon points="0 0,7 2.5,0 5" fill="#f97316"/>
                </marker>
                <marker id="ar-alloc" markerWidth="7" markerHeight="5" refX="7" refY="2.5" orient="auto">
                  <polygon points="0 0,7 2.5,0 5" fill="#06b6d4"/>
                </marker>
                <marker id="ar-cycle" markerWidth="7" markerHeight="5" refX="7" refY="2.5" orient="auto">
                  <polygon points="0 0,7 2.5,0 5" fill="#ef4444"/>
                </marker>
                <filter id="g-red"><feGaussianBlur stdDeviation="3"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
              </defs>
              {edges.map((e, idx) => {
                const path = edgePath(e.from, e.to)
                if (!path) return null
                const inCycle = deadlocked.has(e.from) && deadlocked.has(e.to)
                return <path key={idx} d={path} fill="none"
                  stroke={inCycle ? '#ef4444' : e.type === 'request' ? '#f97316' : '#06b6d4'}
                  strokeWidth={inCycle ? 3 : 2}
                  strokeDasharray={inCycle ? '4,3' : e.type === 'request' ? '5,3' : 'none'}
                  markerEnd={inCycle ? 'url(#ar-cycle)' : e.type === 'request' ? 'url(#ar-req)' : 'url(#ar-alloc)'}
                  className={inCycle ? 'animate-[dash-march_0.5s_linear_infinite]' : ''} />
              })}
              {Array.from({length: resources}, (_, j) => {
                const p = positions[`R${j}`]; if (!p) return null
                const dc = deadlocked.has(`R${j}`)
                return <g key={`R${j}`}>
                  {dc && <rect x={p.x-32} y={p.y-32} width={64} height={64} rx={8} fill="none" stroke="#ef4444" strokeWidth="2" opacity="0.4"
                    className="animate-[pulse-ring_1.5s_ease-in-out_infinite]" />}
                  <rect x={p.x-26} y={p.y-26} width={52} height={52} rx={6}
                    fill={`${R_COLORS[j % 6]}15`} stroke={dc ? '#ef4444' : R_COLORS[j % 6]} strokeWidth="2.5"
                    filter={dc ? 'url(#g-red)' : 'none'} />
                  <text x={p.x} y={p.y+1} textAnchor="middle" dominantBaseline="central"
                    fill={R_COLORS[j % 6]} fontSize="13" fontFamily="monospace" fontWeight="bold">R{j}</text>
                </g>
              })}
              {Array.from({length: processes}, (_, i) => {
                const p = positions[`P${i}`]; if (!p) return null
                const dc = deadlocked.has(`P${i}`)
                return <g key={`P${i}`}>
                  {dc && <circle cx={p.x} cy={p.y} r={34} fill="none" stroke="#ef4444" strokeWidth="2" opacity="0.4"
                    className="animate-[pulse-ring_1.5s_ease-in-out_infinite]" />}
                  <circle cx={p.x} cy={p.y} r={r}
                    fill={`${P_COLORS[i % 6]}15`} stroke={dc ? '#ef4444' : P_COLORS[i % 6]} strokeWidth="2.5"
                    filter={dc ? 'url(#g-red)' : 'none'} />
                  <text x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central"
                    fill={P_COLORS[i % 6]} fontSize="13" fontFamily="monospace" fontWeight="bold">P{i}</text>
                  <circle cx={p.x+16} cy={p.y+16} r="4" fill={dc ? '#ef4444' : '#22c55e'} />
                </g>
              })}
              <g transform="translate(10, 10)">
                <line x1="0" y1="0" x2="16" y2="0" stroke="#f97316" strokeWidth="2" strokeDasharray="4,2"/>
                <text x="20" y="4" fill="#94a3b8" fontSize="9">Request</text>
                <line x1="0" y1="14" x2="16" y2="14" stroke="#06b6d4" strokeWidth="2"/>
                <text x="20" y="18" fill="#94a3b8" fontSize="9">Allocation</text>
                <line x1="0" y1="28" x2="16" y2="28" stroke="#ef4444" strokeWidth="2" strokeDasharray="3,3"/>
                <text x="20" y="32" fill="#94a3b8" fontSize="9">Cycle</text>
              </g>
            </svg>
          </div>

          {/* Result */}
          {result && (
            <div className={`rounded-xl p-5 border ${result.deadlocked ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'}`}>
              <div className="flex items-center gap-2 mb-2">
                {result.deadlocked ? <AlertTriangle size={22} className="text-red-500" /> : <CheckCircle2 size={22} className="text-green-600" />}
                <span className={`font-semibold ${result.deadlocked ? 'text-red-700' : 'text-green-800'}`}>
                  {result.deadlocked ? '❌ Deadlock Detected' : '✅ No Deadlock'}
                </span>
              </div>
              {result.deadlocked && result.cyclePath.length > 0 && (
                <p className="text-sm font-mono text-slate-600 mb-1">Cycle: {result.cyclePath.join(' → ')}</p>
              )}
              {result.deadlocked && (
                <p className="text-sm text-slate-500">Deadlocked: {result.deadlockedProcesses.join(', ') || 'None'}</p>
              )}

              {result.processStates && (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-400">
                        <th className="text-left py-1.5 pr-2 font-mono">Process</th>
                        <th className="text-left py-1.5 px-2 font-mono">Allocated</th>
                        <th className="text-left py-1.5 px-2 font-mono">Waiting</th>
                        <th className="text-left py-1.5 pl-2 font-mono">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.processStates.map((ps) => (
                        <tr key={ps.name} className="border-b border-slate-100">
                          <td className="py-1.5 pr-2 font-mono text-slate-700">{ps.name}</td>
                          <td className="py-1.5 px-2 text-slate-500">{ps.allocated.join(', ') || '—'}</td>
                          <td className="py-1.5 px-2 text-slate-500">{ps.waiting.join(', ') || '—'}</td>
                          <td className={`py-1.5 pl-2 font-medium ${
                            ps.status === 'deadlocked' ? 'text-red-600' : ps.status === 'running' ? 'text-green-600' : 'text-amber-600'
                          }`}>
                            {ps.status === 'deadlocked' ? '💀 Deadlocked' : ps.status === 'running' ? '✅ Running' : '⏳ Idle'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ===== SIDEBAR (1/4) ===== */}
        <div className="space-y-4">
          <div className="text-sm font-semibold text-slate-700 mb-1">Quick Load</div>

          <button onClick={() => loadExample('deadlock')}
            className="w-full bg-white border-2 border-red-200 hover:border-red-400 hover:shadow-md rounded-xl p-5 text-left transition-all group">
            <div className="text-lg mb-1">💀</div>
            <div className="text-sm font-semibold text-slate-800">Deadlock Example</div>
            <div className="text-[11px] text-slate-500 mt-0.5">2 processes, 2 resources<br/>Classic cycle deadlock</div>
          </button>

          <button onClick={() => loadExample('safe')}
            className="w-full bg-white border-2 border-green-200 hover:border-green-400 hover:shadow-md rounded-xl p-5 text-left transition-all group">
            <div className="text-lg mb-1">✅</div>
            <div className="text-sm font-semibold text-slate-800">Safe Example</div>
            <div className="text-[11px] text-slate-500 mt-0.5">3 processes, 2 resources<br/>No cycle — safe</div>
          </button>

          <button onClick={() => loadExample('selfloop')}
            className="w-full bg-white border-2 border-amber-200 hover:border-amber-400 hover:shadow-md rounded-xl p-5 text-left transition-all group">
            <div className="text-lg mb-1">🔄</div>
            <div className="text-sm font-semibold text-slate-800">Self-Loop Example</div>
            <div className="text-[11px] text-slate-500 mt-0.5">1 process, 1 resource<br/>Trivial self-loop deadlock</div>
          </button>
        </div>
      </div>
    </div>
  )
}
