/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type View = 'dashboard' | 'movements' | 'detail' | 'register' | 'register_income';

export type Category = 
  | 'Alimentación' 
  | 'Transporte' 
  | 'Servicios públicos' 
  | 'Ropa y compras' 
  | 'Entretenimiento' 
  | 'Salud' 
  | 'Otros'
  | 'Salario'
  | 'Trabajo independiente'
  | 'Negocio'
  | 'Inversiones'
  | 'Regalo'
  | 'Bonificación'
  | 'Reembolso';

export type MovementType = 'expense' | 'income';

export interface Movement {
  id: string;
  type: MovementType;
  amount: number;
  category: Category;
  description: string;
  date: string;
  time?: string;
  notes?: string;
  paymentMethod?: string;
}

export interface BudgetSummary {
  monthlyBudget: number;
  totalSpent: number;
  availableBalance: number;
}

export interface DailyExpense {
  day: number;
  amount: number;
}
