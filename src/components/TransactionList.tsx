import { Transaction } from '@/types/finance';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  highlightCategory?: string;
}

export function TransactionList({ transactions, onDelete, highlightCategory }: TransactionListProps) {
  const sortedTransactions = [...transactions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <Card className="border-2 rounded-xl">
      <CardContent className="space-y-2 pt-6">
        {sortedTransactions.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">No transactions yet</p>
        ) : (
          sortedTransactions.map((transaction) => (
            <div
              key={transaction.id}
              className={cn(
                'flex items-center justify-between p-4 rounded-xl border-2 transition-all hover:shadow-md hover:scale-102',
                highlightCategory && transaction.category === highlightCategory && 'bg-accent border-primary ring-2 ring-primary/20'
              )}
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium capitalize">{transaction.category}</span>
                  <span className="text-xs px-2 py-1 rounded bg-muted text-muted-foreground">
                    {transaction.type}
                  </span>
                </div>
                {transaction.description && (
                  <p className="text-sm text-muted-foreground">{transaction.description}</p>
                )}
                <p className="text-xs text-muted-foreground">{new Date(transaction.date).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={cn(
                  'font-bold',
                  transaction.type === 'income' ? 'text-success' : 'text-destructive'
                )}>
                  {transaction.type === 'income' ? '+' : '-'}₹{transaction.amount.toFixed(2)}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onDelete(transaction.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
