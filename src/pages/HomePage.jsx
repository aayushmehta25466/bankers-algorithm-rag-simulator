import { useNavigate } from 'react-router-dom'
import { Shield, Share2 } from 'lucide-react'

export default function HomePage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-2xl w-full text-center">
        <h1 className="text-4xl font-bold text-slate-800 mb-2">
          Banker's + RAG Simulator
        </h1>
        <p className="text-slate-500 mb-10">
          Visualize deadlock avoidance and detection. Click an algorithm to start.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <button
            onClick={() => navigate('/banker')}
            className="bg-white border-2 border-slate-200 rounded-2xl p-8 text-center
                       hover:border-blue-400 hover:shadow-lg hover:-translate-y-1
                       transition-all duration-200 group"
          >
            <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4
                            group-hover:bg-blue-100 transition-colors">
              <Shield size={28} className="text-blue-600" />
            </div>
            <h2 className="text-lg font-semibold text-slate-800 mb-1">Banker's Algorithm</h2>
            <p className="text-sm text-slate-500">Deadlock avoidance safety check</p>
          </button>

          <button
            onClick={() => navigate('/rag')}
            className="bg-white border-2 border-slate-200 rounded-2xl p-8 text-center
                       hover:border-violet-400 hover:shadow-lg hover:-translate-y-1
                       transition-all duration-200 group"
          >
            <div className="w-14 h-14 bg-violet-50 rounded-2xl flex items-center justify-center mx-auto mb-4
                            group-hover:bg-violet-100 transition-colors">
              <Share2 size={28} className="text-violet-600" />
            </div>
            <h2 className="text-lg font-semibold text-slate-800 mb-1">RAG Algorithm</h2>
            <p className="text-sm text-slate-500">Resource allocation graph detection</p>
          </button>
        </div>
      </div>
    </div>
  )
}
