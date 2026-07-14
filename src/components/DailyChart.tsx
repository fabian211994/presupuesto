import { motion } from 'motion/react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import { DailyExpense } from '../types';
import { formatCOP } from '../utils/formatters';

interface DailyChartProps {
  data: DailyExpense[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#1e2128] text-white p-3 rounded-lg shadow-xl border border-slate-700/50">
        <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">Día {label} de Jun</p>
        <p className="text-sm font-bold text-indigo-400">{formatCOP(payload[0].value)}</p>
      </div>
    );
  }
  return null;
};

export default function DailyChart({ data }: DailyChartProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.3 }}
      className="bg-[#16181d] p-8 rounded-2xl border border-slate-800/40 relative h-full flex flex-col"
      id="daily-chart-container"
    >
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-base font-bold text-white tracking-tight">Comportamiento de Gastos Diarios</h3>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]" />
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Gasto Diario</span>
        </div>
      </div>
      
      <div className="flex-1 w-full min-h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
            <defs>
              <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e2128" />
            <XAxis 
              dataKey="day" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#475569', fontSize: 10, fontWeight: 600 }}
              dy={15}
              tickFormatter={(value) => `${value} Jun`}
              ticks={[1, 7, 14, 21, 26, 30]}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#475569', fontSize: 10, fontWeight: 600 }}
              tickFormatter={(value) => `$${value/1000}k`}
              ticks={[0, 50000, 100000, 150000, 200000]}
              domain={[0, 200000]}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#334155', strokeWidth: 1 }} />
            <Area 
              type="monotone" 
              dataKey="amount" 
              stroke="#6366f1" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorAmount)" 
              animationDuration={1500}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-800/40">
        <span className="text-[9px] font-bold text-slate-600 uppercase tracking-[0.2em]">Inicio de mes</span>
        <span className="text-[9px] font-bold text-slate-600 uppercase tracking-[0.2em]">Hoy</span>
      </div>
    </motion.div>
  );
}
