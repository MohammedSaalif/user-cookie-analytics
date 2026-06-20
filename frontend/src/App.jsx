import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import SessionsView from './pages/SessionsView';
import HeatmapView from './pages/HeatmapView';
import { Activity, Map } from 'lucide-react';

function App() {
  return (
    <Router>
      <div className="min-h-screen flex bg-gray-900 text-gray-100 font-sans">
        {/* Sidebar */}
        <aside className="w-64 border-r border-gray-800 bg-gray-900/50 backdrop-blur flex flex-col hidden md:flex z-10 relative">
          <div className="p-6 flex items-center gap-3 border-b border-gray-800">
            <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">CausalAnalytics</h1>
          </div>
          
          <nav className="flex-1 p-4 space-y-2">
            <NavLink 
              to="/" 
              className={({ isActive }) => 
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-inner' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'}`
              }
            >
              <Activity className="w-5 h-5" />
              <span className="font-medium">Sessions</span>
            </NavLink>
            <NavLink 
              to="/heatmap" 
              className={({ isActive }) => 
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-inner' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'}`
              }
            >
              <Map className="w-5 h-5" />
              <span className="font-medium">Heatmap</span>
            </NavLink>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 relative overflow-hidden flex flex-col">
          {/* Subtle background glow */}
          <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/20 blur-[120px] rounded-full pointer-events-none"></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-purple-600/10 blur-[120px] rounded-full pointer-events-none"></div>

          <div className="flex-1 overflow-y-auto p-8 relative z-10 custom-scrollbar">
            <Routes>
              <Route path="/" element={<SessionsView />} />
              <Route path="/heatmap" element={<HeatmapView />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}

export default App;
