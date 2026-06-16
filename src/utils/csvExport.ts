import { Transaction } from '@/types/finance';

export const exportTransactionsToCSV = (transactions: Transaction[]) => {
  if (transactions.length === 0) {
    throw new Error('No transactions to export');
  }

  // CSV headers
  const headers = ['Date', 'Type', 'Category', 'Description', 'Amount'];
  
  // Convert transactions to CSV rows
  const rows = transactions.map(t => [
    t.date,
    t.type,
    t.category,
    t.description || '',
    t.amount.toFixed(2)
  ]);

  // Combine headers and rows
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  // Create blob and download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `transactions_${new Date().toISOString().slice(0, 10)}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
