export interface Transaction {
  id: string;
  user_id: string;
  amount: number;
  date: string;
  category: string;
  description: string;
  type: 'income' | 'expense';
  created_at: string;
  updated_at: string;
}

export interface Budget {
  id: string;
  category: string;
  monthlyLimit: number;
  month: string;
}

export type VoiceStatus = 'idle' | 'listening' | 'processing';

export interface VoiceCommand {
  action: 'add-expense' | 'add-income' | 'show-budget' | 'filter-category' | 'show-balance';
  params?: {
    amount?: number;
    category?: string;
  };
}
