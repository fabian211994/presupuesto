import { motion } from 'motion/react';
import { 
  Utensils, 
  Bus, 
  Lightbulb, 
  ShoppingBag, 
  Film, 
  Activity, 
  MoreHorizontal,
  DollarSign
} from 'lucide-react';
import { Movement, Category, MovementType } from '../types';

interface MovementListProps {
  movements: Movement[];
  onSelect?: (movement: Movement) => void;
  showAllButton?: boolean;
  onShowAll?: () => void;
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

export default function MovementList({ movements, onSelect, showAllButton, onShowAll }: MovementListProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="bg-[#16181d] p-6 rounded-2xl border border-slate-800/40"
      id="movement-list-container"
    >
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Movimientos recientes</h3>
        {showAllButton && (
          <button 
            onClick={onShowAll}
            className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest hover:text-indigo-300 transition-colors"
          >
            Ver todos
          </button>
        )}
      </div>

      <div className="space-y-6">
        {movements.map((movement, index) => {
          const Icon = getCategoryIcon(movement.category);
          const colors = getCategoryColors(movement.category, movement.type);
          const isIncome = movement.type === 'income';
          
          return (
            <motion.div 
              key={movement.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + (index * 0.1) }}
              className="flex items-center justify-between group cursor-pointer"
              onClick={() => onSelect?.(movement)}
            >
              <div className="flex items-center gap-4">
                <div className={`p-2.5 rounded-full ${colors} transition-transform group-hover:scale-110`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white mb-0.5">{movement.description}</h4>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">
                    {movement.date} • {isIncome ? 'Ingreso' : movement.category}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className={`text-sm font-bold tracking-tight ${isIncome ? 'text-emerald-500' : 'text-white'}`}>
                  {isIncome ? '+' : '$'} {new Intl.NumberFormat('es-CO').format(movement.amount)}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
