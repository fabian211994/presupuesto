import { motion } from 'motion/react';
import { useState } from 'react';
import { Wallet, TrendingUp, CreditCard, Edit2, Check } from 'lucide-react';
import { formatCOP } from '../utils/formatters';
import { BudgetSummary } from '../types';

interface SummaryCardsProps {
  summary: BudgetSummary;
  onUpdateBudget: (newBudget: number) => void;
}

export default function SummaryCards({ summary, onUpdateBudget }: SummaryCardsProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempBudget, setTempBudget] = useState(summary.monthlyBudget.toString());

  const handleSave = () => {
    const val = parseInt(tempBudget);
    if (!isNaN(val) && val > 0) {
      onUpdateBudget(val);
    }
    setIsEditing(false);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {/* Monthly Budget */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#16181d] p-6 rounded-2xl flex items-center gap-5 border border-slate-800/40 relative group"
        id="summary-budget"
      >
        <div className="p-3 bg-[#1e2128] rounded-xl">
          <Wallet className="w-5 h-5 text-indigo-400" />
        </div>
        <div className="flex-1">
          <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">Presupuesto mensual</p>
          {isEditing ? (
            <div className="flex items-center gap-2">
              <input
                autoFocus
                type="number"
                value={tempBudget}
                onChange={(e) => setTempBudget(e.target.value)}
                onBlur={handleSave}
                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                className="bg-[#1e2128] border border-indigo-500/50 rounded px-2 py-1 text-white text-lg font-bold w-full focus:outline-none"
              />
              <button onClick={handleSave} className="text-emerald-500">
                <Check className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div 
              className="flex items-center gap-2 cursor-pointer group/item"
              onClick={() => setIsEditing(true)}
            >
              <h3 className="text-xl font-bold text-white tracking-tight">{formatCOP(summary.monthlyBudget)}</h3>
              <Edit2 className="w-3 h-3 text-slate-600 group-hover/item:text-indigo-400 transition-colors" />
            </div>
          )}
        </div>
      </motion.div>

      {/* Total Spent */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-[#16181d] p-6 rounded-2xl flex items-center gap-5 border border-slate-800/40 relative overflow-hidden group"
        id="summary-spent"
      >
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-rose-500/80" />
        <div className="p-3 bg-[#1e2128] rounded-xl">
          <TrendingUp className="w-5 h-5 text-rose-500" />
        </div>
        <div>
          <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">Total gastado</p>
          <h3 className="text-xl font-bold text-rose-500">{formatCOP(summary.totalSpent)}</h3>
        </div>
      </motion.div>

      {/* Available Balance */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className={`p-6 rounded-2xl flex items-center gap-5 shadow-lg transition-colors duration-500 ${
          summary.availableBalance < 0 
            ? 'bg-gradient-to-br from-rose-600 to-rose-700 shadow-rose-900/20' 
            : 'bg-gradient-to-br from-indigo-600 to-indigo-700 shadow-indigo-900/20'
        }`}
        id="summary-balance"
      >
        <div className="p-3 bg-white/10 rounded-xl">
          <CreditCard className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="text-[9px] font-bold text-indigo-100 uppercase tracking-widest mb-1">Saldo disponible</p>
          <h3 className="text-xl font-bold text-white">{formatCOP(summary.availableBalance)}</h3>
        </div>
      </motion.div>
    </div>
  );
}
