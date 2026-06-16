import { useEffect, useRef } from 'react';
import { Chart, CategoryScale, LinearScale, LineElement, PointElement, Tooltip, Legend, LineController } from 'chart.js';
import { Transaction } from '@/types/finance';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

Chart.register(CategoryScale, LinearScale, LineElement, PointElement, Tooltip, Legend, LineController);

interface TrendChartProps {
  transactions: Transaction[];
}

export function TrendChart({ transactions }: TrendChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    // Group by month for net income trend
    const monthlyData: Record<string, number> = {};
    
    transactions.forEach((t) => {
      const month = new Date(t.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      if (!monthlyData[month]) {
        monthlyData[month] = 0;
      }
      monthlyData[month] += t.type === 'income' ? t.amount : -t.amount;
    });

    const labels = Object.keys(monthlyData).slice(-6); // Last 6 months
    const data = labels.map(month => monthlyData[month]);

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    chartRef.current = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Net Income',
            data,
            borderColor: 'hsl(160, 84%, 39%)',
            backgroundColor: 'hsla(160, 84%, 39%, 0.1)',
            borderWidth: 3,
            fill: true,
            tension: 0.4,
            pointRadius: 5,
            pointHoverRadius: 7,
            pointBackgroundColor: 'hsl(160, 84%, 39%)',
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
                const value = context.parsed.y || 0;
                return `Net: ₹${value.toFixed(2)}`;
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
        <CardTitle>Income Trend</CardTitle>
        <p className="text-sm text-muted-foreground">6-month net income overview</p>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <canvas ref={canvasRef}></canvas>
        </div>
      </CardContent>
    </Card>
  );
}
