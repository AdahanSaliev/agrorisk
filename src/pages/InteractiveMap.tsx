import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Info, MapPin } from "lucide-react";

export default function InteractiveMap() {
  const [regions, setRegions] = useState<any[]>([]);
  const [selectedRegion, setSelectedRegion] = useState<any>(null);

  useEffect(() => {
    fetch("/api/regions").then(res => res.json()).then(data => {
      setRegions(data);
      if(data.length > 0) setSelectedRegion(data[0]);
    });
  }, []);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 h-full flex flex-col">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white mb-1">Интерактивная карта Кыргызстана</h2>
        <p className="text-slate-400 text-sm">Мониторинг климатических условий по областям</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-[500px]">
        <div className="lg:col-span-2 glass-panel p-6 relative flex items-center justify-center overflow-hidden bg-slate-900/60">
          <div className="absolute inset-0 bg-[url('https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Kyrgyzstan_location_map.svg/1000px-Kyrgyzstan_location_map.svg.png')] bg-contain bg-center bg-no-repeat opacity-20 hue-rotate-180 brightness-150 saturate-50"></div>
          
          <div className="relative z-10 w-full h-full flex items-center justify-center">
            {/* Mocked interactive points for regions */}
            <div className="relative w-full max-w-lg aspect-video">
              {regions.map((reg, idx) => {
                // simple math to spread points out
                const coords = [
                  { top: "30%", left: "60%" }, // Chuy
                  { top: "70%", left: "30%" }, // Osh
                  { top: "50%", left: "20%" }, // Jalal-Abad
                  { top: "80%", left: "10%" }, // Batken
                  { top: "60%", left: "70%" }, // Naryn
                  { top: "20%", left: "20%" }, // Talas
                  { top: "40%", left: "85%" }, // Issyk-Kul
                ];
                const pos = coords[idx % coords.length];
                const isActive = selectedRegion?.id === reg.id;
                
                return (
                  <button 
                    key={reg.id}
                    onClick={() => setSelectedRegion(reg)}
                    className="absolute group"
                    style={{ ...pos }}
                  >
                    <span className="relative flex h-4 w-4">
                      {isActive && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>}
                      <span className={`relative inline-flex rounded-full h-4 w-4 border-2 border-slate-900 ${isActive ? 'bg-emerald-500' : 'bg-slate-500 group-hover:bg-cyan-400'} transition-colors`}></span>
                    </span>
                    <span className={`absolute top-6 left-1/2 -translate-x-1/2 text-xs font-mono font-bold whitespace-nowrap px-2 py-1 rounded bg-slate-900/80 border ${isActive ? 'border-emerald-500/50 text-emerald-400' : 'border-slate-700/50 text-slate-400'}`}>
                      {reg.name.split(' ')[0]}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 flex flex-col space-y-4">
          <div className="flex items-center space-x-3 mb-2">
            <div className="p-2 bg-emerald-500/10 rounded-lg">
              <MapPin className="text-emerald-400 w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white">{selectedRegion?.name || "Выберите область"}</h3>
          </div>

          {selectedRegion && (
            <div className="space-y-4 font-mono text-sm">
              <div className="flex justify-between border-b border-slate-700/50 pb-2">
                <span className="text-slate-400">Население</span>
                <span className="text-white">{(selectedRegion.population || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-b border-slate-700/50 pb-2">
                <span className="text-slate-400">СХ Площадь (га)</span>
                <span className="text-white">{(selectedRegion.agricultural_area || 0).toLocaleString()}</span>
              </div>
              
              <div className="pt-4 space-y-3">
                <p className="text-xs text-slate-500 font-sans tracking-wide uppercase">Сводка погоды (сегодня)</p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-950/50 rounded-xl border border-slate-800/80">
                    <p className="text-xs text-slate-400 mb-1">Температура</p>
                    <p className="text-lg font-bold text-cyan-400">+22°C</p>
                  </div>
                  <div className="p-3 bg-slate-950/50 rounded-xl border border-slate-800/80">
                    <p className="text-xs text-slate-400 mb-1">Влажность</p>
                    <p className="text-lg font-bold text-blue-400">45%</p>
                  </div>
                  <div className="p-3 bg-slate-950/50 rounded-xl border border-slate-800/80">
                    <p className="text-xs text-slate-400 mb-1">Осадки</p>
                    <p className="text-lg font-bold text-emerald-400">2.1 мм</p>
                  </div>
                  <div className="p-3 bg-slate-950/50 rounded-xl border border-slate-800/80">
                    <p className="text-xs text-slate-400 mb-1">Ветер</p>
                    <p className="text-lg font-bold text-slate-300">5 км/ч</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 flex items-start space-x-3">
                <Info className="w-5 h-5 text-emerald-500 shrink-0" />
                <p className="text-xs text-slate-300 font-sans leading-relaxed">
                  Показатели в норме. Прогнозируется стабильный климатический фон на ближайшие 72 часа для проведения полевых работ.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
