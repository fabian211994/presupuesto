import { motion } from 'motion/react';
import { ChevronLeft, Calendar, Tag, Clock, FileText, Edit3, DollarSign } from 'lucide-react';
import { Movement, Category, MovementType } from '../types';
import { formatCOP } from '../utils/formatters';
import { 
  Utensils, 
  Bus, 
  Lightbulb, 
  ShoppingBag, 
  Film, 
  Activity, 
  MoreHorizontal 
} from 'lucide-react';

interface DetailViewProps {
  movement: Movement | null;
  onBack: () => void;
}

const getCategoryIcon = (category: Category) => {
  switch (category) {
    case 'Alimentación': return Utensils;
    case 'Transporte': return Bus;
    case 'Servicios públicos': return Lightbulb;
    case 'Ropa y compras': return ShoppingBag;
    case 'Entretenimiento': return Film;
    case 'Salud': return Activity;
    case 'Salario':
    case 'Trabajo independiente':
    case 'Negocio':
    case 'Inversiones':
    case 'Regalo':
    case 'Bonificación':
    case 'Reembolso': return DollarSign;
    default: return MoreHorizontal;
  }
};

const getCategoryColors = (category: Category, type: MovementType = 'expense') => {
  if (type === 'income') return 'bg-emerald-500/10 text-emerald-400';
  
  switch (category) {
    case 'Alimentación': return 'bg-orange-500/10 text-orange-400';
    case 'Transporte': return 'bg-blue-500/10 text-blue-400';
    case 'Servicios públicos': return 'bg-emerald-500/10 text-emerald-400';
    case 'Ropa y compras': return 'bg-rose-500/10 text-rose-400';
    case 'Entretenimiento': return 'bg-purple-500/10 text-purple-400';
    case 'Salud': return 'bg-indigo-500/10 text-indigo-400';
    default: return 'bg-slate-500/10 text-slate-400';
  }
};

export default function DetailView({ movement, onBack }: DetailViewProps) {
  if (!movement) {
    return (
      <div className="max-w-2xl mx-auto">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors mb-8 group"
        >
          <ChevronLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
          <span className="text-sm font-bold uppercase tracking-widest">Volver</span>
        </button>
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <p className="text-slate-500 font-medium italic">Selecciona un gasto en Movimientos para ver el detalle</p>
        </div>
      </div>
    );
  }

  const Icon = getCategoryIcon(movement.category);
  const colors = getCategoryColors(movement.category, movement.type);
  const isIncome = movement.type === 'income';

  return (
    <div className="max-w-2xl mx-auto">
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors mb-8 group"
      >
        <ChevronLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
        <span className="text-sm font-bold uppercase tracking-widest">Volver</span>
      </button>

      <div className="bg-[#16181d] rounded-3xl border border-slate-800/40 overflow-hidden shadow-2xl">
        {/* Header/Amount Section */}
        <div className="p-8 border-b border-slate-800/40 text-center bg-gradient-to-b from-[#1c1f26] to-transparent">
          <div className={`w-16 h-16 rounded-2xl ${colors} mx-auto mb-6 flex items-center justify-center shadow-lg`}>
            <Icon className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">{movement.description}</h2>
          <p className={`text-4xl font-bold tracking-tight mt-4 ${isIncome ? 'text-emerald-500' : 'text-rose-500'}`}>
            {isIncome ? '+' : '-'}{formatCOP(movement.amount)}
          </p>
        </div>

        {/* Details Section */}
        <div className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-center gap-4">
              <div className="p-2.5 bg-[#1e2128] rounded-xl">
                <Calendar className="w-5 h-5 text-slate-400" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-0.5">Fecha</p>
                <p className="text-sm font-bold text-white">{movement.date}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="p-2.5 bg-[#1e2128] rounded-xl">
                <Clock className="w-5 h-5 text-slate-400" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-0.5">Hora</p>
                <p className="text-sm font-bold text-white">{movement.time || 'No especificada'}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="p-2.5 bg-[#1e2128] rounded-xl">
                <Tag className="w-5 h-5 text-slate-400" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-0.5">Categoría</p>
                <p className="text-sm font-bold text-white">{movement.category}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="p-2.5 bg-[#1e2128] rounded-xl">
                <FileText className="w-5 h-5 text-slate-400" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-0.5">ID Movimiento</p>
                <p className="text-sm font-mono text-slate-400">#{movement.id.padStart(6, '0')}</p>
              </div>
            </div>
          </div>

          {movement.notes && (
            <div className="pt-6 border-t border-slate-800/40">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Notas</p>
              <p className="text-sm text-slate-300 leading-relaxed italic">"{movement.notes}"</p>
            </div>
          )}

          <div className="pt-8">
            <button className="w-full bg-[#1e2128] hover:bg-[#252a33] text-white py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all border border-slate-700/30">
              <Edit3 className="w-4 h-4" />
              Editar Movimiento
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
