import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Shield, CheckCircle2, XCircle, Play, Pause, SkipForward, RefreshCw } from 'lucide-react'
import { calculateNeed, isSafeState, resourceRequest } from '../algorithms/banker'

const PCOLORS = ['pc0','pc1','pc2','pc3','pc4','pc5']

const EXAMPLES = {
  safe: {
    alloc: [[0,1,0],[2,0,0],[3,0,2],[2,1,1],[0,0,2]],
    max: [[7,5,3],[3,2,2],[9,0,2],[2,2,2],[4,3,3]],
    avail: [3,3,2],
  },
  unsafe: {
    alloc: [[1,1],[2,0],[1,0]],
    max: [[4,3],[3,2],[2,2]],
    avail: [1,1],
  },
}

export default function BankerPage() {
  const navigate = useNavigate()
  const [n, setN] = useState(5)
  const [m, setM] = useState(3)
  const [alloc, setAlloc] = useState(EXAMPLES.safe.alloc.map(r => [...r]))
  const [mx, setMx] = useState(EXAMPLES.safe.max.map(r => [...r]))
  const [avail, setAvail] = useState([...EXAMPLES.safe.avail])
  const [result, setResult] = useState(null)
  const [steps, setSteps] = useState([])
  const [activeStep, setActiveStep] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const [reqPid, setReqPid] = useState(0)
  const [reqVecArr, setReqVecArr] = useState(Array(m).fill(0))
  const [reqResult, setReqResult] = useState(null)

  const need = useMemo(() => calculateNeed(mx, alloc), [mx, alloc])
  const totals = useMemo(() =>
    mx[0]?.map((_, j) => mx.reduce((s, row) => s + row[j], 0)) || [],
    [mx]
  )

  const resizeMatrices = (newN, newM) => {
    const resize = (mat) =>
      Array.from({ length: newN }, (_, i) =>
        Array.from({ length: newM }, (_, j) =>
          (mat[i] && mat[i][j] !== undefined) ? mat[i][j] : 0
        )
      )
    setAlloc(resize(alloc))
    setMx(resize(mx))
    setAvail(prev => {
      const a = [...prev]
      while (a.length < newM) a.push(0)
      return a.slice(0, newM)
    })
    setResult(null); setSteps([]); setActiveStep(-1); setPlaying(false); setReqResult(null); setReqVecArr(Array(newM).fill(0))
  }

  const handleNChange = (val) => { setN(val); resizeMatrices(val, m) }
  const handleMChange = (val) => { setM(val); resizeMatrices(n, val) }

  const loadExample = (key) => {
    const ex = EXAMPLES[key]
    setN(ex.alloc.length); setM(ex.alloc[0].length)
    setAlloc(ex.alloc.map(r => [...r]))
    setMx(ex.max.map(r => [...r]))
    setAvail([...ex.avail])
    setResult(null); setSteps([]); setActiveStep(-1); setPlaying(false); setReqResult(null)
    setTimeout(() => runSafety(ex.alloc.map(r => [...r]), ex.max.map(r => [...r]), [...ex.avail]), 80)
  }

  const runSafety = (a, x, v) => {
    const aa = a || alloc, xx = x || mx, vv = v || avail
    const log = []
    const res = isSafeState(vv, xx, aa, (s) => log.push({...s}))
    setResult(res); setSteps(log); setActiveStep(-1); setPlaying(false)
  }

  const playAll = () => {
    if (steps.length === 0) return
    setActiveStep(0); setPlaying(true)
    let i = 0
    const interval = setInterval(() => {
      i++; if (i >= steps.length) { clearInterval(interval); setPlaying(false) }
      setActiveStep(i)
    }, 600)
    window.__si = interval
  }

  const stepForward = () => {
    setActiveStep(p => Math.min(p + 1, steps.length - 1))
    setPlaying(false); clearInterval(window.__si)
  }

  const updateCell = (matrix, setter, i, j, val) => {
    const copy = matrix.map(r => [...r])
    copy[i][j] = Math.max(0, parseInt(val) || 0)
    setter(copy); setResult(null); setSteps([])
  }

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/')} className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
          <ArrowLeft size={20} className="text-slate-600" />
        </button>
        <h1 className="text-xl font-bold text-slate-800">Banker's Algorithm Simulator</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* ===== MAIN CONTENT (3/4) ===== */}
        <div className="lg:col-span-3 space-y-5">

          {/* Sliders */}
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <div className="flex justify-between text-sm text-slate-500 mb-1.5">
                  <span>Processes</span>
                  <span className="font-mono font-semibold text-blue-600">{n}</span>
                </div>
                <input type="range" min="1" max="10" value={n}
                  onChange={(e) => handleNChange(Number(e.target.value))}
                  className="w-full accent-blue-500 h-1.5 bg-slate-200 rounded-full appearance-none cursor-pointer" />
              </div>
              <div>
                <div className="flex justify-between text-sm text-slate-500 mb-1.5">
                  <span>Resources</span>
                  <span className="font-mono font-semibold text-blue-600">{m}</span>
                </div>
                <input type="range" min="1" max="6" value={m}
                  onChange={(e) => handleMChange(Number(e.target.value))}
                  className="w-full accent-blue-500 h-1.5 bg-slate-200 rounded-full appearance-none cursor-pointer" />
              </div>
            </div>
          </div>

          {/* Matrices grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Allocation */}
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-sm font-semibold text-slate-700 mb-3">Allocation Matrix</div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead><tr>
                    <th className="w-7 pb-1.5"></th>
                    {Array.from({length: m}, (_, j) => <th key={j} className="text-slate-400 font-mono font-normal pb-1.5 px-1">R{j}</th>)}
                  </tr></thead>
                  <tbody>
                    {alloc.map((row, i) => (
                      <tr key={i}>
                        <td className="text-slate-400 font-mono text-[10px] align-middle">P{i}</td>
                        {row.map((v, j) => (
                          <td key={j} className="px-0.5 py-0.5">
                            <input type="number" min="0" value={v}
                              onChange={(e) => updateCell(alloc, setAlloc, i, j, e.target.value)}
                              className="w-full max-w-[58px] h-9 text-center border border-slate-200 rounded-lg text-xs font-mono
                                        focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none bg-white" />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Maximum */}
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-sm font-semibold text-slate-700 mb-3">Maximum Matrix</div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead><tr>
                    <th className="w-7 pb-1.5"></th>
                    {Array.from({length: m}, (_, j) => <th key={j} className="text-slate-400 font-mono font-normal pb-1.5 px-1">R{j}</th>)}
                  </tr></thead>
                  <tbody>
                    {mx.map((row, i) => (
                      <tr key={i}>
                        <td className="text-slate-400 font-mono text-[10px] align-middle">P{i}</td>
                        {row.map((v, j) => (
                          <td key={j} className="px-0.5 py-0.5">
                            <input type="number" min="0" value={v}
                              onChange={(e) => updateCell(mx, setMx, i, j, e.target.value)}
                              className="w-full max-w-[58px] h-9 text-center border border-slate-200 rounded-lg text-xs font-mono
                                        focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none bg-white" />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Available + Need */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-sm font-semibold text-slate-700 mb-3">Available Resources</div>
              <div className="flex gap-2">
                {avail.map((v, j) => (
                  <div key={j} className="flex flex-col items-center">
                    <span className="text-[10px] text-slate-400 font-mono mb-0.5">R{j}</span>
                    <input type="number" min="0" value={v}
                      onChange={(e) => {
                        const c = [...avail]; c[j] = Math.max(0, parseInt(e.target.value)||0)
                        setAvail(c); setResult(null); setSteps([])
                      }}
                      className="w-14 h-9 text-center border border-slate-200 rounded-lg text-xs font-mono focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none bg-white" />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-sm font-semibold text-slate-700 mb-3">Need Matrix <span className="text-[10px] text-slate-400 font-normal">(Max − Allocation)</span></div>
              <div className="overflow-x-auto">
                <table className="text-xs">
                  <thead><tr>
                    <th className="w-7 pb-1"></th>
                    {Array.from({length: m}, (_, j) => <th key={j} className="text-slate-400 font-mono font-normal pb-1 px-1">R{j}</th>)}
                  </tr></thead>
                  <tbody>
                    {need.map((row, i) => (
                      <tr key={i}>
                        <td className="text-slate-400 font-mono text-[10px]">P{i}</td>
                        {row.map((v, j) => (
                          <td key={j} className="px-0.5 py-0.5">
                            <div className={`w-12 h-9 flex items-center justify-center rounded-lg text-xs font-mono border ${
                              v > (avail[j] || 0) ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-slate-50 border-slate-100 text-slate-600'
                            }`}>{v}</div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Check Safety button */}
          <button onClick={() => runSafety()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl text-sm font-semibold transition-colors flex items-center gap-2 shadow-sm">
            <Shield size={16} /> Check Safety
          </button>

          {/* Resource Bars */}
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-sm font-semibold text-slate-700 mb-3">Resource Availability</div>
            <div className="space-y-2">
              {avail.map((v, j) => {
                const total = totals[j] || 1
                const pct = Math.round((v / total) * 100)
                return (
                  <div key={j} className="flex items-center gap-3">
                    <span className="text-xs text-slate-500 font-mono w-6">R{j}</span>
                    <div className="flex-1 h-4 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-r from-blue-400 to-blue-500 transition-all duration-300"
                        style={{ width: `${Math.min(pct, 100)}%` }} />
                    </div>
                    <span className="text-xs text-slate-400 font-mono w-24 text-right">{v} / {total} ({pct}%)</span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Result */}
          {result && (
            <div className={`rounded-xl p-5 border ${result.safe ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
              <div className="flex items-center gap-2 mb-2">
                {result.safe ? <CheckCircle2 size={24} className="text-green-600" /> : <XCircle size={24} className="text-red-500" />}
                <span className={`text-base font-semibold ${result.safe ? 'text-green-800' : 'text-red-700'}`}>
                  {result.safe ? '✅ System is SAFE' : '❌ System is UNSAFE'}
                </span>
              </div>
              {result.safe && (
                <div className="flex items-center gap-2 flex-wrap mt-2">
                  <span className="text-sm text-slate-500">Sequence:</span>
                  {result.sequence.map((pid, idx) => (
                    <span key={pid} className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-medium border ${PCOLORS[pid % 6]}`}>
                      P{pid} {idx < result.sequence.length - 1 && <span className="ml-1 text-slate-300">→</span>}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Visual Process Flow */}
          {steps.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-slate-700">Process Flow</h3>
                <div className="flex gap-1">
                  <button onClick={() => { setActiveStep(-1); setPlaying(false); clearInterval(window.__si) }}
                    className="p-1.5 hover:bg-slate-100 rounded text-slate-400" title="Reset"><RefreshCw size={14} /></button>
                  <button onClick={playAll} disabled={playing}
                    className="p-1.5 hover:bg-slate-100 rounded text-slate-400 disabled:opacity-40" title="Play"><Play size={14} /></button>
                  <button onClick={() => { setPlaying(false); clearInterval(window.__si) }} disabled={!playing}
                    className="p-1.5 hover:bg-slate-100 rounded text-slate-400 disabled:opacity-40" title="Pause"><Pause size={14} /></button>
                  <button onClick={stepForward}
                    className="p-1.5 hover:bg-slate-100 rounded text-slate-400" title="Next"><SkipForward size={14} /></button>
                </div>
              </div>
              <div className="space-y-2">
                {steps.map((s, idx) => {
                  const shown = activeStep === -1 || idx <= activeStep
                  const current = idx === activeStep
                  if (!shown && activeStep !== -1) return null
                  return (
                    <div key={idx} className={`rounded-xl border p-3.5 transition-all duration-300 ${
                      current && s.type === 'finish' ? 'bg-green-50 border-green-200 ring-1 ring-green-300' :
                      current && s.type === 'deadlock' ? 'bg-red-50 border-red-200 ring-1 ring-red-300' :
                      current ? 'bg-blue-50 border-blue-200 ring-1 ring-blue-300' :
                      idx < activeStep ? 'bg-white border-slate-200 opacity-60' : 'bg-white border-slate-100'
                    }`}>
                      <div className="flex items-start gap-3 text-sm">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                          current ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-500'
                        }`}>{idx + 1}</div>
                        {s.type === 'check' && (
                          <div className="flex flex-wrap items-center gap-3">
                            <span className={`inline-flex px-2 py-0.5 rounded text-xs font-mono font-medium border ${PCOLORS[s.process % 6]}`}>P{s.process}</span>
                            <span className="font-mono text-slate-500">Need [{s.need.join(',')}]</span>
                            <span className={`font-semibold ${s.canExec ? 'text-green-600' : 'text-red-400'}`}>{s.canExec ? '≤' : '>'}</span>
                            <span className="font-mono text-slate-500">Work [{s.work.join(',')}]</span>
                            <span className={s.canExec ? 'text-green-600' : 'text-amber-600'}>{s.canExec ? '✅ Executes' : '⏳ Waiting'}</span>
                          </div>
                        )}
                        {s.type === 'finish' && (
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="text-green-700 font-semibold">✅ P{s.process} finishes!</span>
                            <span className="text-slate-500">Work ← [{s.work.join(',')}]</span>
                            <span className="text-xs text-slate-400">Seq: {s.safeSequence.map(p => `P${p}`).join('→')}</span>
                          </div>
                        )}
                        {s.type === 'deadlock' && (
                          <span className="text-red-600 font-semibold">💀 Deadlock — no process can proceed</span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Resource Request */}
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Resource Request</h3>
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <div className="text-xs text-slate-400 mb-1">Process</div>
                <select value={reqPid} onChange={(e) => { setReqPid(Number(e.target.value)); setReqResult(null) }}
                  className="border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono bg-white outline-none focus:border-blue-400">
                  {Array.from({length: n}, (_, i) => <option key={i} value={i}>P{i}</option>)}
                </select>
              </div>
              <div>
                <div className="text-xs text-slate-400 mb-1">Request vector</div>
                <div className="flex gap-1.5">
                  {Array.from({length: m}, (_, j) => (
                    <div key={j} className="flex flex-col items-center">
                      <span className="text-[9px] text-slate-400 font-mono mb-0.5">R{j}</span>
                      <input type="number" min="0" value={reqVecArr[j] ?? 0}
                        onChange={(e) => {
                          const c = [...reqVecArr]; c[j] = Math.max(0, parseInt(e.target.value)||0)
                          setReqVecArr(c); setReqResult(null)
                        }}
                        className="w-12 h-9 text-center border border-slate-200 rounded-lg text-xs font-mono focus:border-blue-400 focus:ring-1 focus:ring-blue-400 outline-none bg-white" />
                    </div>
                  ))}
                </div>
              </div>
              <button onClick={() => {
                const res = resourceRequest(reqPid, reqVecArr, avail, mx, alloc)
                setReqResult(res)
                if (res.success) { setAvail(res.newAvailable); setAlloc(res.newAllocation); setTimeout(() => runSafety(res.newAllocation, mx, res.newAvailable), 200) }
              }} className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors">
                Submit
              </button>
            </div>
            {reqResult && (
              <div className={`mt-3 p-3 rounded-lg text-sm border ${reqResult.success ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-600'}`}>
                {reqResult.message}
              </div>
            )}
          </div>
        </div>

        {/* ===== SIDEBAR (1/4) ===== */}
        <div className="space-y-4">
          <div className="text-sm font-semibold text-slate-700 mb-1">Quick Load</div>

          <button onClick={() => loadExample('safe')}
            className="w-full bg-white border-2 border-blue-200 hover:border-blue-400 hover:shadow-md rounded-xl p-5 text-left transition-all group">
            <div className="text-lg mb-1">🎲</div>
            <div className="text-sm font-semibold text-slate-800">Safe Example</div>
            <div className="text-[11px] text-slate-500 mt-0.5">5 processes, 3 resources<br/>Safe state with sequence</div>
          </button>

          <button onClick={() => loadExample('unsafe')}
            className="w-full bg-white border-2 border-red-200 hover:border-red-400 hover:shadow-md rounded-xl p-5 text-left transition-all group">
            <div className="text-lg mb-1">💀</div>
            <div className="text-sm font-semibold text-slate-800">Deadlock Example</div>
            <div className="text-[11px] text-slate-500 mt-0.5">3 processes, 2 resources<br/>Unsafe — no safe sequence</div>
          </button>

          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-xs text-slate-500 leading-relaxed">
            <strong className="text-slate-700">How it works:</strong><br/>
            1. Adjust sliders for P/R count<br/>
            2. Edit matrices directly<br/>
            3. Click <strong>Check Safety</strong><br/>
            4. Watch the process flow<br/>
            5. Try a resource request
          </div>
        </div>
      </div>
    </div>
  )
}
