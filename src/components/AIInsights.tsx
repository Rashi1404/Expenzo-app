import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Lightbulb, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';
import { Transaction } from '@/types/finance';

interface AIInsightsProps {
  transactions: Transaction[];
}

export const AIInsights = ({ transactions }: AIInsightsProps) => {
  const generateInsights = () => {
    if (transactions.length === 0) {
      return [{
        type: 'info',
        title: 'Start Tracking',
        description: 'Add transactions to get personalized financial insights',
        icon: Lightbulb,
        variant: 'default' as const,
      }];
    }

    const insights: any[] = [];
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Filter transactions by month
    const lastMonthTransactions = transactions.filter(t => {
      const date = new Date(t.date);
      return date >= lastMonth && date < currentMonth;
    });

    const currentMonthTransactions = transactions.filter(t => {
      const date = new Date(t.date);
      return date >= currentMonth;
    });

    // Calculate expenses by category
    const categoryExpenses: { [key: string]: number } = {};
    transactions.filter(t => t.type === 'expense').forEach(t => {
      categoryExpenses[t.category] = (categoryExpenses[t.category] || 0) + parseFloat(t.amount.toString());
    });

    // Find top spending category
    const topCategory = Object.entries(categoryExpenses).sort((a, b) => b[1] - a[1])[0];
    if (topCategory) {
      const percentage = ((topCategory[1] / transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + parseFloat(t.amount.toString()), 0)) * 100).toFixed(0);
      insights.push({
        type: 'warning',
        title: `Top Spending: ${topCategory[0].charAt(0).toUpperCase() + topCategory[0].slice(1)}`,
        description: `${percentage}% of your expenses (₹${topCategory[1].toFixed(0)}). Consider reviewing this category.`,
        icon: AlertCircle,
        variant: 'warning' as const,
      });
    }

    // Compare month-over-month spending
    const lastMonthExpenses = lastMonthTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + parseFloat(t.amount.toString()), 0);
    const currentMonthExpenses = currentMonthTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + parseFloat(t.amount.toString()), 0);

    if (lastMonthExpenses > 0 && currentMonthExpenses > lastMonthExpenses) {
      const increase = (((currentMonthExpenses - lastMonthExpenses) / lastMonthExpenses) * 100).toFixed(0);
      insights.push({
        type: 'alert',
        title: 'Spending Increased',
        description: `You've spent ${increase}% more this month compared to last month. Consider cutting back.`,
        icon: TrendingUp,
        variant: 'destructive' as const,
      });
    } else if (lastMonthExpenses > 0 && currentMonthExpenses < lastMonthExpenses) {
      const decrease = (((lastMonthExpenses - currentMonthExpenses) / lastMonthExpenses) * 100).toFixed(0);
      insights.push({
        type: 'success',
        title: 'Great Job!',
        description: `You've reduced spending by ${decrease}% compared to last month. Keep it up!`,
        icon: TrendingDown,
        variant: 'default' as const,
      });
    }

    // Savings rate insight
    const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + parseFloat(t.amount.toString()), 0);
    const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + parseFloat(t.amount.toString()), 0);
    
    if (totalIncome > 0) {
      const savingsRate = (((totalIncome - totalExpenses) / totalIncome) * 100).toFixed(0);
      const savingsRateNum = parseFloat(savingsRate);
      
      if (savingsRateNum > 20) {
        insights.push({
          type: 'success',
          title: 'Excellent Savings Rate',
          description: `You're saving ${savingsRate}% of your income. You're on track for financial security!`,
          icon: TrendingUp,
          variant: 'default' as const,
        });
      } else if (savingsRateNum > 0) {
        insights.push({
          type: 'info',
          title: 'Improve Your Savings',
          description: `Current savings rate: ${savingsRate}%. Try to reach at least 20% for better financial health.`,
          icon: Lightbulb,
          variant: 'secondary' as const,
        });
      }
    }

    return insights.slice(0, 3); // Show top 3 insights
  };

  const insights = generateInsights();

  return (
    <Card className="card-hover">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-warning" />
          AI Financial Insights
        </CardTitle>
        <CardDescription>Personalized tips based on your spending patterns</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {insights.map((insight, index) => {
          const Icon = insight.icon;
          return (
            <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
              <Icon className={`h-5 w-5 mt-0.5 ${
                insight.variant === 'destructive' ? 'text-destructive' : 
                insight.variant === 'warning' ? 'text-warning' : 
                'text-primary'
              }`} />
              <div className="flex-1">
                <h4 className="font-semibold text-sm mb-1">{insight.title}</h4>
                <p className="text-sm text-muted-foreground">{insight.description}</p>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};
