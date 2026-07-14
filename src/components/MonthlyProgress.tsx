import { motion } from 'motion/react';
import { getPercentage, formatCOP } from '../utils/formatters';
import { BudgetSummary } from '../types';

interface MonthlyProgressProps {
  summary: BudgetSummary;
}

export default function MonthlyProgress({ summary }: MonthlyProgressProps) {
  const spentPercentage = Math.round((summary.totalSpent / summary.monthlyBudget) * 100);
  const availablePercentage = 100 - spentPercentage;
  
  // SVG for circular progress (capped at 100 for visual)
  const visualPercentage = Math.min(spentPercentage, 100);
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (visualPercentage / 100) * circumference;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35 }}
      className="bg-[#16181d] p-8 rounded-2xl border border-slate-800/40 mb-8"
      id="monthly-progress-container"
    >
      <h3 className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-8">Progreso del mes</h3>
      
      <div className="flex items-center gap-8 mb-8">
        {/* Circular Progress */}
        <div className="relative flex items-center justify-center">
          <svg className="w-24 h-24 transform -rotate-90">
            <circle
              cx="48"
              cy="48"
              r={radius}
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              className="text-slate-800"
            />
            <motion.circle
              cx="48"
              cy="48"
              r={radius}
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="text-indigo-500"
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-bold text-white leading-none">{spentPercentage}%</span>
            <span className="text-[8px] font-bold text-slate-500 uppercase mt-1">Gastado</span>
          </div>
        </div>

        {/* Text Info */}
        <div className="flex-1">
          <div className="flex flex-col gap-1 mb-4">
            <h4 className="text-sm font-bold text-indigo-400">{formatCOP(summary.totalSpent)}</h4>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">de {formatCOP(summary.monthlyBudget)}</p>
          </div>
          
          {/* Linear Bar */}
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${spentPercentage}%` }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="bg-indigo-500 h-full rounded-full shadow-[0_0_8px_rgba(99,102,241,0.5)]"
            />
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-500 leading-relaxed">
        Te queda el <span className="text-indigo-400 font-bold">{availablePercentage}%</span> de tu presupuesto para los próximos días.
      </p>
    </motion.div>
  );
}
