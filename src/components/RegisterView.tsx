import { motion } from 'motion/react';
import React, { useState } from 'react';
import { ChevronLeft, Plus, DollarSign, Tag, FileText, CheckCircle2 } from 'lucide-react';
import { Category, Movement } from '../types';
import { formatCOP } from '../utils/formatters';

interface RegisterViewProps {
  onBack: () => void;
  onSave: (movement: Omit<Movement, 'id'>) => void;
}

const CATEGORIES: Category[] = [
  'Alimentación', 
  'Transporte', 
  'Servicios públicos', 
  'Ropa y compras', 
  'Entretenimiento', 
  'Salud', 
  'Otros'
];

export default function RegisterView({ onBack, onSave }: RegisterViewProps) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>('Otros');
  const [notes, setNotes] = useState('');
  const [step, setStep] = useState<'form' | 'confirm'>('form');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount && description) {
      setStep('confirm');
    }
  };

  const handleConfirm = () => {
    const today = new Date();
    const formattedDate = `${today.getDate()} de ${today.toLocaleString('es-ES', { month: 'short' })}.`;
    const formattedTime = today.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

    onSave({
      type: 'expense',
      amount: Number(amount),
      description,
      category,
      date: formattedDate,
      time: formattedTime,
      notes: notes || undefined
    });
  };

  if (step === 'confirm') {
    return (
      <div className="max-w-md mx-auto bg-[#16181d] rounded-3xl border border-slate-800/40 p-8 shadow-2xl text-center">
        <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-10 h-10 text-emerald-500" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">¿Confirmar gasto?</h2>
        <p className="text-slate-500 text-sm mb-8">Verifica que la información sea correcta antes de guardar.</p>

        <div className="bg-[#1c1f26] rounded-2xl p-6 mb-8 text-left space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Monto</span>
            <span className="text-lg font-bold text-rose-500">{formatCOP(Number(amount))}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Descripción</span>
            <span className="text-sm font-bold text-white">{description}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Categoría</span>
            <span className="text-sm font-bold text-white">{category}</span>
          </div>
        </div>

        <div className="space-y-3">
          <button 
            onClick={handleConfirm}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-2xl font-bold text-sm transition-all shadow-lg shadow-indigo-600/20"
          >
            Confirmar y Guardar
          </button>
          <button 
            onClick={() => setStep('form')}
            className="w-full text-slate-500 hover:text-white py-2 font-bold text-xs uppercase tracking-widest transition-colors"
          >
            Editar datos
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto">
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors mb-8 group"
      >
        <ChevronLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
        <span className="text-sm font-bold uppercase tracking-widest">Cancelar</span>
      </button>

      <div className="bg-[#16181d] rounded-3xl border border-slate-800/40 p-8 shadow-2xl">
        <div className="flex items-center gap-4 mb-10">
          <div className="w-12 h-12 bg-indigo-600/20 rounded-2xl flex items-center justify-center">
            <Plus className="w-6 h-6 text-indigo-500" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Registrar Gasto</h2>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Ingresa los detalles del pago</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Amount Input */}
          <div className="space-y-3">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Monto del gasto (COP)</label>
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2">
                <DollarSign className="w-5 h-5 text-indigo-500" />
              </div>
              <input 
                type="number" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                required
                className="w-full bg-[#1e2128] border border-slate-800/40 rounded-2xl py-4 pl-12 pr-4 text-white font-bold focus:outline-none focus:border-indigo-500 transition-colors text-lg"
              />
            </div>
          </div>

          {/* Description Input */}
          <div className="space-y-3">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Descripción / Establecimiento</label>
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2">
                <FileText className="w-5 h-5 text-slate-500" />
              </div>
              <input 
                type="text" 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ej. Cena Sushi"
                required
                className="w-full bg-[#1e2128] border border-slate-800/40 rounded-2xl py-4 pl-12 pr-4 text-white font-medium focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>

          {/* Category Selection */}
          <div className="space-y-3">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Categoría</label>
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2">
                <Tag className="w-5 h-5 text-slate-500" />
              </div>
              <select 
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full bg-[#1e2128] border border-slate-800/40 rounded-2xl py-4 pl-12 pr-4 text-white font-medium focus:outline-none focus:border-indigo-500 appearance-none transition-colors"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-5 rounded-2xl font-bold text-sm transition-all shadow-lg shadow-indigo-600/20 active:scale-[0.98]"
          >
            Siguiente
          </button>
        </form>
      </div>
    </div>
  );
}
