import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import { AlertTriangle, Activity, CloudRain, Droplets, Wind, ThermometerSun, Map } from "lucide-react";
import { motion } from "framer-motion";

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [charts, setCharts] = useState<any>(null);

  useEffect(() => {
    fetch("/api/stats").then(res => res.json()).then(setStats);
    fetch("/api/dashboard-charts").then(res => res.json()).then(setCharts);
  }, []);

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'];

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white mb-1">Аналитическая панель</h2>
        <p className="text-slate-400 text-sm">Обзор агроклиматических рисков Кыргызской Республики</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Всего прогнозов" value={stats?.predictions || "..."} icon={Activity} color="text-cyan-400" bg="bg-cyan-400/10" />
        <StatCard title="Регионов в базе" value={stats?.regions || "..."} icon={Map} color="text-blue-400" bg="bg-blue-400/10" />
        <StatCard title="Угроза №1 (Регион)" value={stats?.mostDangerousRegion || "..."} icon={AlertTriangle} color="text-red-400" bg="bg-red-400/10" />
        <StatCard title="Угроза уязвимости" value={stats?.mostDangerousCrop || "..."} icon={ThermometerSun} color="text-orange-400" bg="bg-orange-400/10" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-panel p-6 lg:col-span-2">
          <h3 className="text-sm font-semibold text-slate-300 mb-6 uppercase tracking-wider">Высокие и Критические риски по регионам</h3>
          <div className="h-80 w-full">
            {charts && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.byRegion}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                    itemStyle={{ color: '#e2e8f0' }}
                  />
                  <Bar dataKey="risk_count" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="glass-panel p-6">
          <h3 className="text-sm font-semibold text-slate-300 mb-6 uppercase tracking-wider">Структура рисков</h3>
          <div className="h-64 w-full flex items-center justify-center">
            {charts && (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.risks}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {charts.risks.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-2 justify-center">
             {charts?.risks.map((r: any, i: number) => (
               <div key={r.name} className="flex items-center text-xs text-slate-400">
                 <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                 {r.name} ({r.value})
               </div>
             ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function StatCard({ title, value, icon: Icon, color, bg }: any) {
  return (
    <div className="glass-panel p-5 flex items-center space-x-4">
      <div className={`p-3 rounded-xl ${bg}`}>
        <Icon className={`w-6 h-6 ${color}`} />
      </div>
      <div>
        <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">{title}</p>
        <p className="text-2xl font-bold text-white mt-1">{value}</p>
      </div>
    </div>
  );
}
// End of Dashboard
