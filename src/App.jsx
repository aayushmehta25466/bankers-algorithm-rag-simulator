import { Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import BankerPage from './pages/BankerPage'
import RAGPage from './pages/RAGPage'

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/banker" element={<BankerPage />} />
        <Route path="/rag" element={<RAGPage />} />
      </Routes>
    </div>
  )
}
