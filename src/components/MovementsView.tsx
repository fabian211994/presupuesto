import { motion } from 'motion/react';
import { ChevronLeft, Search, Plus } from 'lucide-react';
import { Movement } from '../types';
import MovementList from './MovementList';

interface MovementsViewProps {
  movements: Movement[];
  onBack: () => void;
  onSelect: (movement: Movement) => void;
  onRegister: () => void;
}

export default function MovementsView({ movements, onBack, onSelect, onRegister }: MovementsViewProps) {
  const hasMovements = movements.length > 0;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-10">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors group"
        >
          <ChevronLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
          <span className="text-sm font-bold uppercase tracking-widest">Dashboard</span>
        </button>

        <h2 className="text-xl font-bold text-white tracking-tight">Historial de Movimientos</h2>
      </div>

      {hasMovements ? (
        <>
          <div className="relative mb-8">
            <div className="absolute left-4 top-1/2 -translate-y-1/2">
              <Search className="w-5 h-5 text-slate-500" />
            </div>
            <input 
              type="text" 
              placeholder="Buscar movimientos..."
              className="w-full bg-[#16181d] border border-slate-800/40 rounded-2xl py-4 pl-12 pr-4 text-sm text-white focus:outline-none focus:border-indigo-500/50 transition-colors"
            />
          </div>

          <div className="space-y-8">
            <div>
              <p className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.2em] mb-4 ml-2">Este mes</p>
              <MovementList movements={movements} onSelect={onSelect} />
            </div>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center py-32 text-center space-y-6 bg-[#16181d]/50 rounded-3xl border border-dashed border-slate-800/60">
          <div className="w-20 h-20 bg-[#16181d] rounded-full flex items-center justify-center shadow-inner">
            <Plus className="w-8 h-8 text-slate-700" />
          </div>
          <div className="space-y-2 max-w-xs px-4">
            <h2 className="text-xl font-bold text-white tracking-tight">Tus gastos van a vivir aquí</h2>
            <p className="text-sm text-slate-500">cada vez que pagues algo, lo registras y aparece en esta lista</p>
          </div>
          <button 
            onClick={onRegister}
            className="bg-[#16181d] hover:bg-[#1e2128] text-white border border-slate-800 px-8 py-4 rounded-2xl font-bold text-sm transition-all active:scale-95"
          >
            Registrar gasto
          </button>
        </div>
      )}
    </div>
  );
}
