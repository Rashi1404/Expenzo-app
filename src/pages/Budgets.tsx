import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, TrendingDown, AlertTriangle, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface Budget {
  id: string;
  category: string;
  monthly_limit: number;
  month: string;
  rollover: boolean;
}

interface Transaction {
  amount: number;
  category: string;
  type: string;
}

const CATEGORIES = ['food', 'transport', 'entertainment', 'shopping', 'bills', 'healthcare', 'other'];

export default function Budgets() {
  const navigate = useNavigate();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState({
    category: '',
    monthly_limit: '',
    rollover: false,
  });
  const [currentMonth] = useState(new Date().toISOString().slice(0, 7));

  useEffect(() => {
    loadBudgets();
    loadTransactions();
  }, []);

  const loadBudgets = async () => {
    try {
      const { data, error } = await supabase
        .from('budgets')
        .select('*')
        .eq('month', currentMonth);

      if (error) throw error;
      setBudgets(data || []);
    } catch (error: any) {
      toast.error('Failed to load budgets');
    }
  };

  const loadTransactions = async () => {
    try {
      const startOfMonth = `${currentMonth}-01`;
      const endOfMonth = new Date(currentMonth + '-01');
      endOfMonth.setMonth(endOfMonth.getMonth() + 1);
      
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('type', 'expense')
        .gte('date', startOfMonth)
        .lt('date', endOfMonth.toISOString().slice(0, 10));

      if (error) throw error;
      setTransactions(data || []);
    } catch (error: any) {
      toast.error('Failed to load transactions');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('budgets')
        .insert([{
          user_id: user.id,
          category: formData.category,
          monthly_limit: parseFloat(formData.monthly_limit),
          month: currentMonth,
          rollover: formData.rollover,
        }]);

      if (error) throw error;

      await loadBudgets();
      setIsFormOpen(false);
      setFormData({ category: '', monthly_limit: '', rollover: false });
      toast.success('Budget created successfully');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('budgets')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await loadBudgets();
      toast.success('Budget deleted');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const getBudgetProgress = (budget: Budget) => {
    const spent = transactions
      .filter(t => t.category === budget.category)
      .reduce((sum, t) => sum + t.amount, 0);
    
    const percentage = (spent / budget.monthly_limit) * 100;
    return { spent, percentage };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background-gradient-start to-background-gradient-end">
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold">Budgets</h1>
                <p className="text-sm text-muted-foreground">
                  Manage your monthly spending limits
                </p>
              </div>
            </div>
            <Button onClick={() => setIsFormOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Budget
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {budgets.length === 0 ? (
            <Card className="col-span-full">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <TrendingDown className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No budgets yet</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Start tracking your spending by setting up your first budget
                </p>
                <Button onClick={() => setIsFormOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Budget
                </Button>
              </CardContent>
            </Card>
          ) : (
            budgets.map((budget) => {
              const { spent, percentage } = getBudgetProgress(budget);
              const isNearLimit = percentage >= 80;
              const isOverLimit = percentage >= 100;

              if (isOverLimit && percentage >= 100) {
                toast.error(`Budget exceeded for ${budget.category}!`, {
                  id: `budget-${budget.id}`,
                });
              } else if (isNearLimit && percentage >= 80 && percentage < 100) {
                toast.warning(`80% of ${budget.category} budget used`, {
                  id: `budget-${budget.id}`,
                });
              }

              return (
                <Card key={budget.id} className={cn(
                  "hover:shadow-lg transition-shadow",
                  isOverLimit && "border-destructive"
                )}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="capitalize">{budget.category}</CardTitle>
                      {isNearLimit && (
                        <AlertTriangle className={cn(
                          "h-5 w-5",
                          isOverLimit ? "text-destructive" : "text-warning"
                        )} />
                      )}
                    </div>
                    <CardDescription>
                      ₹{spent.toFixed(2)} of ₹{budget.monthly_limit.toFixed(2)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Progress 
                      value={Math.min(percentage, 100)} 
                      className={cn(
                        "h-3",
                        isOverLimit && "[&>div]:bg-destructive",
                        isNearLimit && !isOverLimit && "[&>div]:bg-warning"
                      )}
                    />
                    <div className="flex items-center justify-between text-sm">
                      <span className={cn(
                        "font-medium",
                        isOverLimit ? "text-destructive" : isNearLimit ? "text-warning" : "text-muted-foreground"
                      )}>
                        {percentage.toFixed(0)}% used
                      </span>
                      <span className="text-muted-foreground">
                        ₹{(budget.monthly_limit - spent).toFixed(2)} left
                      </span>
                    </div>
                    {budget.rollover && (
                      <p className="text-xs text-muted-foreground">
                        Rollover enabled
                      </p>
                    )}
                    <Button
                      variant="destructive"
                      size="sm"
                      className="w-full"
                      onClick={() => handleDelete(budget.id)}
                    >
                      Delete Budget
                    </Button>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </main>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Budget</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat} className="capitalize">
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="monthly_limit">Monthly Limit (₹)</Label>
              <Input
                id="monthly_limit"
                type="number"
                step="200"
                min="0"
                value={formData.monthly_limit}
                onChange={(e) => setFormData({ ...formData, monthly_limit: e.target.value })}
                required
                placeholder="5000"
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="rollover">Enable Rollover</Label>
              <Switch
                id="rollover"
                checked={formData.rollover}
                onCheckedChange={(checked) => setFormData({ ...formData, rollover: checked })}
              />
            </div>

            <div className="flex gap-2">
              <Button type="submit" className="flex-1">Create Budget</Button>
              <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)} className="flex-1">
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
