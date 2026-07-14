import { motion } from 'motion/react';
import React, { useState } from 'react';
import { ChevronLeft, Plus, DollarSign, Tag, FileText, CheckCircle2, Wallet, Calendar as CalendarIcon } from 'lucide-react';
import { Category, Movement } from '../types';
import { formatCOP } from '../utils/formatters';

interface RegisterIncomeViewProps {
  onBack: () => void;
  onSave: (movement: Omit<Movement, 'id'>) => void;
}

const INCOME_CATEGORIES: Category[] = [
  'Salario',
  'Trabajo independiente',
  'Negocio',
  'Inversiones',
  'Regalo',
  'Bonificación',
  'Reembolso',
  'Otros'
];

const PAYMENT_METHODS = [
  'Efectivo',
  'Cuenta bancaria',
  'Nequi',
  'Daviplata',
  'Tarjeta',
  'Otro'
];

export default function RegisterIncomeView({ onBack, onSave }: RegisterIncomeViewProps) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>('Salario');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState('Cuenta bancaria');
  const [notes, setNotes] = useState('');
  const [step, setStep] = useState<'form' | 'confirm' | 'success'>('form');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount && Number(amount) > 0 && description) {
      setStep('confirm');
    }
  };

  const handleConfirm = () => {
    const selectedDate = new Date(date + 'T12:00:00');
    const formattedDate = `${selectedDate.getDate()} de ${selectedDate.toLocaleString('es-ES', { month: 'short' })}.`;
    const formattedTime = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

    onSave({
      type: 'income',
      amount: Number(amount),
      description,
      category,
      date: formattedDate,
      time: formattedTime,
      notes: notes || undefined,
      paymentMethod
    });

    setStep('success');
    
    // Auto redirect after showing success
    setTimeout(() => {
      onBack();
    }, 2000);
  };

  if (step === 'success') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md mx-auto bg-[#16181d] rounded-3xl border border-slate-800/40 p-10 shadow-2xl text-center"
      >
        <div className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
          <CheckCircle2 className="w-12 h-12 text-emerald-500" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">¡Éxito!</h2>
        <p className="text-slate-400 font-medium">✅ Ingreso registrado correctamente.</p>
        <p className="text-slate-500 text-xs mt-8 uppercase tracking-widest">Redirigiendo al Dashboard...</p>
      </motion.div>
    );
  }

  if (step === 'confirm') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md mx-auto bg-[#16181d] rounded-3xl border border-slate-800/40 p-8 shadow-2xl text-center"
      >
        <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <Wallet className="w-10 h-10 text-emerald-500" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">¿Confirmar ingreso?</h2>
        <p className="text-slate-500 text-sm mb-8">Se añadirá este monto a tu presupuesto disponible.</p>

        <div className="bg-[#1c1f26] rounded-2xl p-6 mb-8 text-left space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Monto</span>
            <span className="text-lg font-bold text-emerald-500">+{formatCOP(Number(amount))}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Descripción</span>
            <span className="text-sm font-bold text-white">{description}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Medio</span>
            <span className="text-sm font-bold text-white">{paymentMethod}</span>
          </div>
        </div>

        <div className="space-y-3">
          <button 
            onClick={handleConfirm}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-2xl font-bold text-sm transition-all shadow-lg shadow-emerald-600/20 active:scale-95"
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
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-xl mx-auto"
    >
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors mb-8 group"
      >
        <ChevronLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
        <span className="text-sm font-bold uppercase tracking-widest">Cancelar</span>
      </button>

      <div className="bg-[#16181d] rounded-3xl border border-slate-800/40 p-8 shadow-2xl">
        <div className="flex items-center gap-4 mb-10">
          <div className="w-12 h-12 bg-emerald-600/20 rounded-2xl flex items-center justify-center">
            <Plus className="w-6 h-6 text-emerald-500" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Registrar Nuevo Ingreso</h2>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Aumenta tu presupuesto mensual</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Amount Input */}
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Valor del ingreso (COP)</label>
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2">
                <DollarSign className="w-5 h-5 text-emerald-500" />
              </div>
              <input 
                type="number" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                required
                min="1"
                className="w-full bg-[#1e2128] border border-slate-800/40 rounded-2xl py-4 pl-12 pr-4 text-white font-bold focus:outline-none focus:border-emerald-500 transition-colors text-lg"
              />
            </div>
            {amount && Number(amount) > 0 && (
              <p className="text-[10px] text-emerald-500 font-bold ml-1">
                Formato: {formatCOP(Number(amount))}
              </p>
            )}
          </div>

          {/* Grid for Description and Category */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Descripción</label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2">
                  <FileText className="w-4 h-4 text-slate-500" />
                </div>
                <input 
                  type="text" 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ej. Salario Junio"
                  required
                  className="w-full bg-[#1e2128] border border-slate-800/40 rounded-2xl py-3.5 pl-11 pr-4 text-white text-sm font-medium focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Categoría</label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2">
                  <Tag className="w-4 h-4 text-slate-500" />
                </div>
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Category)}
                  className="w-full bg-[#1e2128] border border-slate-800/40 rounded-2xl py-3.5 pl-11 pr-4 text-white text-sm font-medium focus:outline-none focus:border-emerald-500 appearance-none transition-colors"
                >
                  {INCOME_CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Grid for Date and Payment Method */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Fecha del ingreso</label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2">
                  <CalendarIcon className="w-4 h-4 text-slate-500" />
                </div>
                <input 
                  type="date" 
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full bg-[#1e2128] border border-slate-800/40 rounded-2xl py-3.5 pl-11 pr-4 text-white text-sm font-medium focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Medio de pago</label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2">
                  <Wallet className="w-4 h-4 text-slate-500" />
                </div>
                <select 
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full bg-[#1e2128] border border-slate-800/40 rounded-2xl py-3.5 pl-11 pr-4 text-white text-sm font-medium focus:outline-none focus:border-emerald-500 appearance-none transition-colors"
                >
                  {PAYMENT_METHODS.map(method => (
                    <option key={method} value={method}>{method}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Observations */}
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Observaciones (Opcional)</label>
            <textarea 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Detalles adicionales sobre el ingreso..."
              rows={3}
              className="w-full bg-[#1e2128] border border-slate-800/40 rounded-2xl p-4 text-white text-sm font-medium focus:outline-none focus:border-emerald-500 transition-colors resize-none"
            />
          </div>

          <button 
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-5 rounded-2xl font-bold text-sm transition-all shadow-lg shadow-emerald-600/20 active:scale-[0.98] mt-4"
          >
            Guardar ingreso
          </button>
        </form>
      </div>
    </motion.div>
  );
}
