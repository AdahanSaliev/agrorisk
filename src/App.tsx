import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from "react-router-dom";
import { BarChart3, Map, LineChart, History, Settings, LogOut, Menu } from "lucide-react";
import Dashboard from "./pages/Dashboard";
import InteractiveMap from "./pages/InteractiveMap";
import Prediction from "./pages/Prediction";
import HistoryPage from "./pages/HistoryPage";

export default function App() {
  return (
    <Router>
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto relative">
          <TopBar />
          <div className="p-6 pb-20 max-w-7xl mx-auto">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/map" element={<InteractiveMap />} />
              <Route path="/prediction" element={<Prediction />} />
              <Route path="/history" element={<HistoryPage />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}

function Sidebar() {
  const location = useLocation();
  const links = [
    { name: "Аналитика", path: "/", icon: BarChart3 },
    { name: "Карта рисков", path: "/map", icon: Map },
    { name: "Прогнозирование", path: "/prediction", icon: LineChart },
    { name: "История и Отчеты", path: "/history", icon: History },
  ];

  return (
    <div className="w-64 glass-panel border-y-0 border-l-0 rounded-none hidden md:flex flex-col z-20">
      <div className="p-6 flex items-center space-x-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 shadow-lg shadow-emerald-500/20 flex items-center justify-center font-bold text-white">
          A
        </div>
        <div>
          <h1 className="text-sm font-bold tracking-wider text-white">AGRO<span className="text-emerald-400">RISK</span></h1>
          <p className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">System KG</p>
        </div>
      </div>
      
      <nav className="flex-1 px-4 space-y-2 mt-4">
        {links.map((link) => {
          const active = location.pathname === link.path;
          return (
            <Link
              key={link.name}
              to={link.path}
              className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                active 
                  ? "bg-slate-800/80 text-emerald-400 shadow-inner border border-slate-700/50" 
                  : "text-slate-400 hover:text-white hover:bg-slate-800/40"
              }`}
            >
              <link.icon className={`w-5 h-5 ${active ? "opacity-100" : "opacity-70"}`} />
              <span className="text-sm font-medium">{link.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4">
        <div className="glass-panel p-4 mb-4 border-emerald-500/20 bg-emerald-500/5">
          <p className="text-xs text-slate-300 mb-2">Статус системы</p>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-sm font-mono text-emerald-400">ОНЛАЙН</span>
          </div>
        </div>
        <button className="flex items-center space-x-3 px-4 py-3 w-full text-slate-400 hover:text-red-400 transition-colors">
          <LogOut className="w-5 h-5 opacity-70" />
          <span className="text-sm font-medium">Выход</span>
        </button>
      </div>
    </div>
  );
}

function TopBar() {
  return (
    <header className="sticky top-0 z-10 glass-panel border-x-0 border-t-0 rounded-none px-6 py-4 flex items-center justify-between">
      <div className="flex items-center md:hidden">
        <button className="text-slate-300">
          <Menu className="w-6 h-6" />
        </button>
      </div>
      
      <div className="hidden md:block">
        <div className="font-mono text-xs text-slate-400 flex items-center space-x-4">
          <span>СЕССИЯ: 8492-X</span>
          <span className="text-slate-600">|</span>
          <span>ДАННЫЕ: СИНХРОНИЗИРОВАНЫ</span>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-medium text-white">Администратор</p>
          <p className="text-xs text-slate-400 font-mono">admin@agro.kg</p>
        </div>
        <div className="w-10 h-10 rounded-full bg-slate-800 border items-center justify-center flex border-slate-700 text-slate-300">
          <Settings className="w-5 h-5"/>
        </div>
      </div>
    </header>
  );
}
