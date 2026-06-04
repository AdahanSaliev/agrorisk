import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, ShieldAlert, Activity } from "lucide-react";

export default function Prediction() {
  const [regions, setRegions] = useState<any[]>([]);
  const [crops, setCrops] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);

  const [form, setForm] = useState({
    region_id: '',
    district: '',
    cmp_crop_id: '',
    temperature: '',
    humidity: '',
    rainfall: '',
    wind_speed: '',
    soil_type: 'Суглинистая'
  });

  useEffect(() => {
    fetch("/api/regions").then(res => res.json()).then(setRegions);
    fetch("/api/crops").then(res => res.json()).then(setCrops);
  }, []);

  const handleChange = (e: any) => {
    setForm({...form, [e.target.name]: e.target.value});
  };

  const calculateRisk = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    setResults(null);
    try {
      const res = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({...form, 
          temperature: Number(form.temperature), 
          humidity: Number(form.humidity), 
          rainfall: Number(form.rainfall), 
          wind_speed: Number(form.wind_speed),
          region_id: Number(form.region_id),
          cmp_crop_id: Number(form.cmp_crop_id)
        })
      });
      const data = await res.json();
      setResults(data.results);
    } catch(err) {
      console.error(err);
    }
    setLoading(false);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white mb-1">Оценка и Прогнозирование Рисков</h2>
        <p className="text-slate-400 text-sm">Нейросетевая модель анализа агроклиматических угроз</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={calculateRisk} className="lg:col-span-7 glass-panel p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs text-slate-400 font-mono">ОБЛАСТЬ</label>
              <select required name="region_id" onChange={handleChange} className="w-full glass-input">
                <option value="">Выберите...</option>
                {regions.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-400 font-mono">РАЙОН</label>
              <input required type="text" name="district" onChange={handleChange} placeholder="Например: Сокулукский" className="w-full glass-input" />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-slate-400 font-mono">СЕЛЬСКОХОЗЯЙСТВЕННАЯ КУЛЬТУРА</label>
            <select required name="cmp_crop_id" onChange={handleChange} className="w-full glass-input">
              <option value="">Выберите культуру...</option>
              {crops.map(c => <option key={c.id} value={c.id}>{c.name} ({c.category})</option>)}
            </select>
          </div>

          <div className="pt-4 border-t border-slate-800">
            <h3 className="text-sm font-semibold text-emerald-400 mb-4">МЕТЕОРОЛОГИЧЕСКИЕ ДАННЫЕ</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-mono uppercase">t (°C)</label>
                <input required type="number" step="0.1" name="temperature" onChange={handleChange} placeholder="25" className="w-full glass-input text-center" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-mono uppercase">Влажность (%)</label>
                <input required type="number" step="0.1" name="humidity" onChange={handleChange} placeholder="60" className="w-full glass-input text-center" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-mono uppercase">Осадки (мм)</label>
                <input required type="number" step="0.1" name="rainfall" onChange={handleChange} placeholder="5" className="w-full glass-input text-center" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-mono uppercase">Ветер (км/ч)</label>
                <input required type="number" step="0.1" name="wind_speed" onChange={handleChange} placeholder="10" className="w-full glass-input text-center" />
              </div>
            </div>
          </div>

          <button 
            disabled={loading}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold py-3 px-4 rounded-xl transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] flex justify-center items-center font-mono tracking-widest disabled:opacity-50"
          >
            {loading ? "АНАЛИЗ..." : "ЗАПУСТИТЬ АНАЛИЗ"}
          </button>
        </form>

        <div className="lg:col-span-5 space-y-4">
          <div className="glass-panel p-6 min-h-[400px]">
             <h3 className="text-sm font-semibold text-slate-300 mb-6 uppercase tracking-wider flex items-center">
               <ShieldAlert className="w-4 h-4 mr-2" />
               Результаты моделирования
             </h3>

             {!results && !loading && (
               <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-4 opacity-50 py-20">
                 <Activity className="w-12 h-12" />
                 <p className="text-sm">Ожидание ввода параметров...</p>
               </div>
             )}

             {loading && (
               <div className="h-full flex flex-col items-center justify-center space-y-4 py-20">
                 <div className="w-8 h-8 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin"></div>
                 <p className="text-sm text-emerald-400 font-mono animate-pulse">РАСЧЕТ ВЕРОЯТНОСТЕЙ...</p>
               </div>
             )}

             {results && (
               <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-4">
                 {results.map((r: any, idx: number) => {
                   let color = 'text-slate-400 bg-slate-900 border-slate-700';
                   let Icon = CheckCircle2;
                   
                   if(r.risk_level === 'Критический') {
                     color = 'text-red-400 bg-red-950/30 border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.1)]';
                     Icon = AlertTriangle;
                   } else if(r.risk_level === 'Высокий') {
                     color = 'text-orange-400 bg-orange-950/30 border-orange-500/50';
                     Icon = AlertTriangle;
                   } else if(r.risk_level === 'Средний') {
                     color = 'text-yellow-400 bg-yellow-950/30 border-yellow-500/50';
                     Icon = AlertTriangle;
                   } else if(r.risk_level === 'Низкий' && r.risk_type !== 'Все в норме') {
                     color = 'text-blue-400 bg-blue-950/30 border-blue-500/50';
                     Icon = AlertTriangle;
                   } else {
                     color = 'text-emerald-400 bg-emerald-950/30 border-emerald-500/50';
                   }

                   return (
                     <div key={idx} className={`p-4 rounded-xl border ${color} transition-all`}>
                       <div className="flex items-start space-x-3 text-sm">
                         <Icon className="w-5 h-5 shrink-0 mt-0.5" />
                         <div>
                           <p className="font-bold flex items-center space-x-2">
                             <span>{r.risk_type} :</span>
                             <span className="uppercase text-[10px] px-2 py-0.5 rounded border border-current">{r.risk_level}</span>
                           </p>
                           <p className="mt-2 text-slate-300 opacity-90">{r.rec}</p>
                         </div>
                       </div>
                     </div>
                   );
                 })}
               </motion.div>
             )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
