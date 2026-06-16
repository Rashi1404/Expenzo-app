import { useEffect, useRef } from 'react';
import { Chart, CategoryScale, LinearScale, BarElement, Tooltip, Legend, BarController } from 'chart.js';
import { Transaction } from '@/types/finance';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

Chart.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend, BarController);

interface IncomeExpenseChartProps {
  transactions: Transaction[];
}

export function IncomeExpenseChart({ transactions }: IncomeExpenseChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    // Group by month
    const monthlyData: Record<string, { income: number; expense: number }> = {};
    
    transactions.forEach((t) => {
      const month = new Date(t.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      if (!monthlyData[month]) {
        monthlyData[month] = { income: 0, expense: 0 };
      }
      if (t.type === 'income') {
        monthlyData[month].income += t.amount;
      } else {
        monthlyData[month].expense += t.amount;
      }
    });

    const labels = Object.keys(monthlyData).slice(-6); // Last 6 months
    const incomeData = labels.map(month => monthlyData[month].income);
    const expenseData = labels.map(month => monthlyData[month].expense);

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    chartRef.current = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Income',
            data: incomeData,
            backgroundColor: 'hsl(160, 84%, 39%)',
            borderWidth: 0,
            borderRadius: 8,
          },
          {
            label: 'Expenses',
            data: expenseData,
            backgroundColor: 'hsl(0, 84%, 60%)',
            borderWidth: 0,
            borderRadius: 8,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: 'hsl(var(--foreground))',
              font: {
                family: 'Inter',
              },
              padding: 15,
            },
          },
          tooltip: {
            callbacks: {
              label: (context) => {
                const label = context.dataset.label || '';
                const value = context.parsed.y || 0;
                return `${label}: ₹${value.toFixed(2)}`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: {
              display: false,
            },
            ticks: {
              color: 'hsl(var(--foreground))',
            },
          },
          y: {
            grid: {
              color: 'hsl(var(--border))',
            },
            ticks: {
              color: 'hsl(var(--foreground))',
              callback: (value) => `₹${value}`,
            },
          },
        },
      },
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
      }
    };
  }, [transactions]);

  return (
    <Card className="border-2 rounded-xl hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle>Income vs Expenses</CardTitle>
        <p className="text-sm text-muted-foreground">Monthly comparison</p>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <canvas ref={canvasRef}></canvas>
        </div>
      </CardContent>
    </Card>
  );
}
