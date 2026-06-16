import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SummaryCardProps {
  title: string;
  amount: number;
  icon: LucideIcon;
  variant?: 'income' | 'expense' | 'balance';
  highlighted?: boolean;
}

export function SummaryCard({ title, amount, icon: Icon, variant = 'balance', highlighted }: SummaryCardProps) {
  const colorClasses = {
    income: 'text-success',
    expense: 'text-destructive',
    balance: amount < 0 ? 'text-destructive' : 'text-primary',  // Red if negative
  };

  return (
    <Card className={cn(
      'transition-all hover:shadow-lg hover:scale-105 duration-200',
      'border-2 rounded-xl',
      highlighted && 'ring-2 ring-primary shadow-xl animate-pulse'
    )}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className="p-2 rounded-lg bg-muted">
          <Icon className="h-5 w-5 text-muted-foreground" />
        </div>
      </CardHeader>
      <CardContent>
        <div className={cn('text-3xl font-bold', colorClasses[variant])}>
          ₹{amount.toFixed(2)}
        </div>
      </CardContent>
    </Card>
  );
}