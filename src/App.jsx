import React from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Home from './pages/Home'
import ProjectDetail from './pages/ProjectDetail'
import Gallery from './pages/Gallery'
import ProjectRenders from './pages/ProjectRenders'
import WorkGallery from './pages/WorkGallery'
import MiniGames from './pages/MiniGames'
import Learning from './pages/Learning'
import TeaRoom from './pages/TeaRoom'

// 我们需要把 Routes 抽离出来，因为 AnimatePresence 需要感知当前的 location
function AnimatedRoutes() {
  const location = useLocation();
  
  return (
    // mode="wait" 表示旧页面完全消失后，新页面再进入，极其丝滑
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/project/p6-echo-editor" element={<Navigate to="/" replace />} />
        <Route path="/project/tea-room" element={<TeaRoom />} />
        <Route path="/project/:id" element={<ProjectDetail />} />
        <Route path="/project/:id/renders" element={<ProjectRenders />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/mini-labs" element={<MiniGames />} />
        <Route path="/learning" element={<Learning />} />
        <Route path="/showcase" element={<Navigate to="/" replace />} />
        <Route path="/work/:id" element={<WorkGallery />} />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <Router>
      <AnimatedRoutes />
    </Router>
  )
}

export default App
