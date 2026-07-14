/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from 'motion/react';
import { useState, useMemo } from 'react';
import { Plus, Sparkles } from 'lucide-react';
import SummaryCards from './components/SummaryCards';
import DailyChart from './components/DailyChart';
import MovementList from './components/MovementList';
import MonthlyProgress from './components/MonthlyProgress';
import DetailView from './components/DetailView';
import MovementsView from './components/MovementsView';
import RegisterView from './components/RegisterView';
import RegisterIncomeView from './components/RegisterIncomeView';
import AssistantDrawer from './components/AssistantDrawer';
import { BUDGET_SUMMARY as initialSummary, RECENT_MOVEMENTS as initialMovements, DAILY_EXPENSES } from './data/mockData';
import { View, Movement, BudgetSummary } from './types';

export default function App() {
  const [view, setView] = useState<View>('dashboard');
  const [movements, setMovements] = useState<Movement[]>(initialMovements);
  const [monthlyBudget, setMonthlyBudget] = useState<number>(initialSummary.monthlyBudget);
  const [selectedMovement, setSelectedMovement] = useState<Movement | null>(null);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [userName] = useState('Fabián');

  const expenses = useMemo(() => movements.filter(m => m.type === 'expense'), [movements]);
  const hasExpenses = expenses.length > 0;

  const summary: BudgetSummary = useMemo(() => {
    const totalSpent = expenses.reduce((acc, m) => acc + m.amount, 0);
    
    const totalIncome = movements
      .filter(m => m.type === 'income')
      .reduce((acc, m) => acc + m.amount, 0);

    return {
      monthlyBudget: monthlyBudget,
      totalSpent,
      availableBalance: (monthlyBudget + totalIncome) - totalSpent
    };
  }, [movements, monthlyBudget]);

  const handleSaveMovement = (newMovement: Omit<Movement, 'id'>) => {
    const movement: Movement = {
      ...newMovement,
      id: Math.random().toString(36).substr(2, 9)
    };
    setMovements([movement, ...movements]);
    setView('dashboard');
  };

  const handleSelectMovement = (movement: Movement) => {
    setSelectedMovement(movement);
    setView('detail');
  };

  return (
    <div className="min-h-screen bg-[#0d0f14] text-slate-300 font-sans selection:bg-indigo-500/30">
      {/* Header Area */}
      <header className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div 
            className="cursor-pointer group"
            onClick={() => setView('dashboard')}
          >
            <h1 className="text-xl font-bold text-white tracking-tight mb-1 group-hover:text-indigo-400 transition-colors">
              Mi Presupuesto Mensual
            </h1>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Resumen de Junio 2026</p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-[#16181d] border border-slate-800/40 px-4 py-2 rounded-full shadow-lg">
              <div className={`w-2 h-2 rounded-full animate-pulse ${summary.availableBalance < 0 ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]' : 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]'}`} />
              <span className={`text-[10px] font-bold tracking-[0.1em] uppercase ${summary.availableBalance < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {summary.availableBalance < 0 ? 'Balance negativo' : 'Balance positivo'}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-6 pb-20">
        <AnimatePresence mode="wait">
          {view === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <SummaryCards 
                summary={summary} 
                onUpdateBudget={setMonthlyBudget}
              />

              {/* Quick Actions Section */}
              <section className="flex flex-col items-center gap-4 py-4" id="quick-actions-section">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Acciones rápidas</p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
                  <button 
                    onClick={() => setView('register_income')}
                    className="w-full sm:w-48 bg-emerald-600/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-600/20 h-12 rounded-2xl text-[11px] font-bold uppercase tracking-widest flex items-center justify-center gap-2.5 transition-all shadow-lg shadow-emerald-900/10 active:scale-[0.98]"
                  >
                    <Plus className="w-4 h-4" />
                    Ingresar Dinero
                  </button>
                  <button 
                    onClick={() => setView('register')}
                    className="w-full sm:w-48 bg-indigo-600 hover:bg-indigo-700 text-white h-12 rounded-2xl text-[11px] font-bold uppercase tracking-widest flex items-center justify-center gap-2.5 transition-all shadow-lg shadow-indigo-600/20 active:scale-[0.98]"
                  >
                    <Plus className="w-4 h-4" />
                    Registrar Gasto
                  </button>
                </div>
              </section>
              
              {hasExpenses ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4">
                  <div className="lg:col-span-2">
                    <DailyChart data={DAILY_EXPENSES} />
                  </div>
                  <aside className="space-y-8">
                    <MonthlyProgress summary={summary} />
                    <MovementList 
                      movements={movements.slice(0, 5)} 
                      onSelect={handleSelectMovement}
                      showAllButton
                      onShowAll={() => setView('movements')}
                    />
                  </aside>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center space-y-6">
                  <div className="w-24 h-24 bg-[#16181d] rounded-full flex items-center justify-center shadow-inner">
                    <Plus className="w-10 h-10 text-slate-700" />
                  </div>
                  <div className="space-y-2 max-w-xs">
                    <h2 className="text-xl font-bold text-white tracking-tight">Aún no hay gastos este mes</h2>
                    <p className="text-sm text-slate-500">Registra el primero y empieza a ver en qué se va la plata</p>
                  </div>
                  <button 
                    onClick={() => setView('register')}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-2xl font-bold text-sm transition-all shadow-lg shadow-indigo-600/20 active:scale-95"
                  >
                    Registrar tu primer gasto
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {view === 'movements' && (
            <motion.div
              key="movements-view"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <MovementsView 
                movements={movements}
                onBack={() => setView('dashboard')}
                onSelect={handleSelectMovement}
                onRegister={() => setView('register')}
              />
            </motion.div>
          )}

          {view === 'detail' && (
            <motion.div
              key="detail-view"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <DetailView 
                movement={selectedMovement}
                onBack={() => setView('dashboard')}
              />
            </motion.div>
          )}

          {view === 'register_income' && (
            <motion.div
              key="register-income-view"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <RegisterIncomeView 
                onBack={() => setView('dashboard')}
                onSave={handleSaveMovement}
              />
            </motion.div>
          )}

          {view === 'register' && (
            <motion.div
              key="register-view"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <RegisterView 
                onBack={() => setView('dashboard')}
                onSave={handleSaveMovement}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Global Footer */}
        <footer className="mt-16 text-center">
          <p className="text-[9px] font-bold text-slate-600 uppercase tracking-[0.3em]">
            Visualización de datos simulada para fines ilustrativos
          </p>
        </footer>
      </main>

      {/* AI Assistant Floating Button */}
      <button 
        onClick={() => setIsAssistantOpen(true)}
        className="fixed bottom-8 right-8 w-14 h-14 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-2xl shadow-indigo-600/40 hover:scale-110 active:scale-95 transition-all z-40 group"
      >
        <Sparkles className="w-6 h-6 group-hover:animate-pulse" />
      </button>

      {/* AI Assistant Drawer */}
      <AssistantDrawer 
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
        onRegisterExpense={(expense) => handleSaveMovement({ ...expense, type: 'expense' })}
        availableBalance={summary.availableBalance}
        userName={userName}
      />
    </div>
  );
}

