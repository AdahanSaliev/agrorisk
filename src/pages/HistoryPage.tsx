import { useState, useEffect } from "react";
import { format } from "date-fns";
import { Download, FileText, Search } from "lucide-react";
import * as XLSX from 'xlsx';
import { jsPDF } from "jspdf";

export default function HistoryPage() {
  const [history, setHistory] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetch("/api/history").then(res => res.json()).then(setHistory);
  }, []);

  const filtered = history.filter(h => 
    h.region_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    h.crop_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    h.risk_type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(filtered.map(h => ({
      'Регион': h.region_name,
      'Культура': h.crop_name,
      'Тип риска': h.risk_type,
      'Уровень': h.risk_level,
      'Рекомендация': h.recommendation,
      'Дата': format(new Date(h.prediction_date), 'dd.MM.yyyy HH:mm')
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "History");
    XLSX.writeFile(wb, "AgroRisk_Report.xlsx");
  };

  const exportPDF = () => {
    // Simple jsPDF implementation
    const doc = new jsPDF();
    doc.text("AgroRisk System - Report", 10, 10);
    let y = 20;
    filtered.slice(0, 30).forEach((h, i) => {
      doc.text(`${i+1}. ${h.region_name} | ${h.crop_name} | ${h.risk_type} (${h.risk_level})`, 10, y);
      y += 10;
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
    });
    doc.save("AgroRisk_Report.pdf");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between space-y-4 md:space-y-0">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white mb-1">История и Отчеты</h2>
          <p className="text-slate-400 text-sm">Журнал прогнозирования и экспорт аналитики</p>
        </div>
        <div className="flex space-x-3">
          <button onClick={exportPDF} className="flex items-center space-x-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-sm transition-colors border border-slate-700">
            <FileText className="w-4 h-4" />
            <span>PDF</span>
          </button>
          <button onClick={exportExcel} className="flex items-center space-x-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm transition-colors shadow-lg shadow-emerald-500/20">
            <Download className="w-4 h-4" />
            <span>Excel</span>
          </button>
        </div>
      </div>

      <div className="glass-panel p-6 flex flex-col h-[600px]">
        <div className="relative mb-6">
          <Search className="w-5 h-5 absolute left-3 top-3.5 text-slate-500" />
          <input 
            type="text" 
            placeholder="Поиск по региону, культуре или риску..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900/50 border border-slate-700 rounded-xl pl-10 pr-4 py-3 outline-none focus:border-emerald-500/50 text-sm font-mono text-slate-300"
          />
        </div>

        <div className="flex-1 overflow-auto rounded-xl border border-slate-700/50">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-900/80 sticky top-0 backdrop-blur-sm shadow z-10">
              <tr className="text-xs uppercase tracking-wider text-slate-400 font-mono">
                <th className="p-4 font-medium border-b border-slate-700/50">Дата</th>
                <th className="p-4 font-medium border-b border-slate-700/50">Регион</th>
                <th className="p-4 font-medium border-b border-slate-700/50">Культура</th>
                <th className="p-4 font-medium border-b border-slate-700/50">Риск</th>
                <th className="p-4 font-medium border-b border-slate-700/50">Уровень</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-800/50">
              {filtered.map((item, idx) => (
                <tr key={item.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="p-4 text-slate-400">{format(new Date(item.prediction_date), 'dd.MM.yyyy HH:mm')}</td>
                  <td className="p-4 text-white">{item.region_name}</td>
                  <td className="p-4 text-slate-300">{item.crop_name}</td>
                  <td className="p-4 text-slate-300">{item.risk_type}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 flex w-min rounded text-[10px] uppercase font-bold border ${
                      item.risk_level === 'Критический' ? 'text-red-400 border-red-500/50 bg-red-500/10' :
                      item.risk_level === 'Высокий' ? 'text-orange-400 border-orange-500/50 bg-orange-500/10' :
                      item.risk_level === 'Средний' ? 'text-yellow-400 border-yellow-500/50 bg-yellow-500/10' :
                      'text-emerald-400 border-emerald-500/50 bg-emerald-500/10'
                    }`}>
                      {item.risk_level}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="p-8 text-center text-slate-500 text-sm">
              Нет данных для отображения
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
