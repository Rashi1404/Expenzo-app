import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, DollarSign, TrendingUp, TrendingDown, Wallet, Settings, Target, Download, Search, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useVoiceCommands } from '@/hooks/useVoiceCommands';
import { VoiceButton } from '@/components/VoiceButton';
import { EnhancedVoiceButton } from '@/components/EnhancedVoiceButton';
import { VoiceHelpDialog } from '@/components/VoiceHelpDialog';
import { AIInsights } from '@/components/AIInsights';
import { SummaryCard } from '@/components/SummaryCard';
import { TransactionForm } from '@/components/TransactionForm';
import { TransactionList } from '@/components/TransactionList';
import { ExpenseChart } from '@/components/ExpenseChart';
import { IncomeExpenseChart } from '@/components/IncomeExpenseChart';
import { TrendChart } from '@/components/TrendChart';
import { Transaction, VoiceCommand } from '@/types/finance';
import { toast } from 'sonner';
import { exportTransactionsToCSV } from '@/utils/csvExport';

const Index = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formInitialData, setFormInitialData] = useState<Partial<Transaction> | undefined>();
  const [highlightedBalance, setHighlightedBalance] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string | undefined>();
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Check auth state
  useEffect(() => {
    checkUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadTransactions();
      } else {
        navigate('/auth');
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
    if (!user) {
      navigate('/auth');
      return;
    }
    await loadTransactions();
    setIsLoading(false);
  };

  const loadTransactions = async () => {
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .order('date', { ascending: false });

      if (error) throw error;
      
      setTransactions((data as Transaction[]) || []);
    } catch (error: any) {
      console.error('Error loading transactions:', error);
      toast.error('Failed to load transactions');
    }
  };

  const handleVoiceCommand = (command: VoiceCommand) => {
    switch (command.action) {
      case 'add-expense':
        setFormInitialData({
          type: 'expense',
          amount: command.params?.amount,
          category: command.params?.category,
        });
        setIsFormOpen(true);
        toast.success(`Opening form for ${command.params?.category} expense`);
        break;
      case 'add-income':
        setFormInitialData({
          type: 'income',
          amount: command.params?.amount,
        });
        setIsFormOpen(true);
        toast.success('Opening income form');
        break;
      case 'show-budget':
        navigate('/budgets');
        toast.success('Opening budgets page');
        break;
      case 'filter-category':
        setFilterCategory(command.params?.category);
        toast.success(`Filtering by ${command.params?.category}`);
        break;
      case 'show-balance':
        setHighlightedBalance(true);
        setTimeout(() => setHighlightedBalance(false), 3000);
        toast.success(`Available balance: ₹${summary.balance.toFixed(2)}`);
        break;
    }
  };

  const { voiceStatus, startListening, stopListening, isSupported } = useVoiceCommands(handleVoiceCommand);

  const summary = useMemo(() => {
    const income = transactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    const expenses = transactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    return {
      income,
      expenses,
      balance: income - expenses,
    };
  }, [transactions]);

  const handleAddTransaction = async (transaction: Omit<Transaction, 'id' | 'createdAt'>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('transactions')
        .insert([{
          user_id: user.id,
          amount: transaction.amount,
          date: transaction.date,
          category: transaction.category,
          description: transaction.description,
          type: transaction.type,
        }]);

      if (error) throw error;

      await loadTransactions();
      setIsFormOpen(false);
      setFormInitialData(undefined);
      toast.success(`${transaction.type === 'income' ? 'Income' : 'Expense'} added successfully`);
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    try {
      const { error } = await supabase
        .from('transactions')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await loadTransactions();
      toast.success('Transaction deleted');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleExportCSV = () => {
    try {
      exportTransactionsToCSV(transactions);
      toast.success('Transactions exported successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to export transactions');
    }
  };

  const handleEnhancedVoiceCommand = (command: string, params?: any) => {
    switch (command) {
      case 'add_transaction':
        setFormInitialData({
          type: params.type,
          amount: params.amount,
          category: params.category,
          description: 'Added via voice',
        });
        setIsFormOpen(true);
        break;
      case 'navigate':
        navigate(params);
        break;
      case 'query_expenses':
        const totalExpenses = transactions
          .filter(t => t.type === 'expense')
          .reduce((sum, t) => sum + t.amount, 0);
        speak(`Your total expenses are ${totalExpenses.toFixed(0)} rupees`);
        toast.info(`Total Expenses: ₹${totalExpenses.toFixed(0)}`);
        break;
      case 'query_income':
        const totalIncome = transactions
          .filter(t => t.type === 'income')
          .reduce((sum, t) => sum + t.amount, 0);
        speak(`Your total income is ${totalIncome.toFixed(0)} rupees`);
        toast.info(`Total Income: ₹${totalIncome.toFixed(0)}`);
        break;
      case 'query_balance':
        const balance = summary.balance;
        speak(`Your current balance is ${balance.toFixed(0)} rupees`);
        toast.info(`Balance: ₹${balance.toFixed(0)}`);
        setHighlightedBalance(true);
        setTimeout(() => setHighlightedBalance(false), 3000);
        break;
      case 'show_charts':
        document.getElementById('charts-section')?.scrollIntoView({ behavior: 'smooth' });
        break;
      case 'show_tips':
        const tips = [
          'Try to save at least 20% of your income each month',
          'Review your subscriptions and cancel unused ones',
          'Cook at home more often to reduce food expenses',
          'Set up automatic transfers to your savings account',
        ];
        const randomTip = tips[Math.floor(Math.random() * tips.length)];
        speak(randomTip);
        toast.info(randomTip, { duration: 5000 });
        break;
    }
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/auth');
  };

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const query = searchQuery.toLowerCase();
      const matchesSearch = !query || 
        t.description?.toLowerCase().includes(query) ||
        t.category.toLowerCase().includes(query) ||
        t.amount.toString().includes(query) ||
        t.date.includes(query);
      
      const matchesCategory = !filterCategory || t.category === filterCategory;
      
      return matchesSearch && matchesCategory;
    });
  }, [transactions, searchQuery, filterCategory]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/10">
      {/* Header */}
      <header className="border-b bg-card/80 backdrop-blur-md sticky top-0 z-10 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-primary/10">
                <Wallet className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  Expenzo
                </h1>
                <p className="text-sm text-muted-foreground hidden sm:block">AI-powered finance tracking</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <EnhancedVoiceButton onCommand={handleEnhancedVoiceCommand} />
              <VoiceHelpDialog />
              <Button variant="outline" size="icon" onClick={() => navigate('/budgets')} title="Budgets" className="btn-transition">
                <Target className="h-5 w-5" />
              </Button>
              <Button variant="outline" size="icon" onClick={() => navigate('/settings')} title="Settings" className="btn-transition">
                <Settings className="h-5 w-5" />
              </Button>
              <Button variant="outline" size="icon" onClick={handleLogout} title="Logout" className="btn-transition">
                <LogOut className="h-5 w-5" />
              </Button>
              <Button onClick={() => {
                setFormInitialData(undefined);
                setIsFormOpen(true);
              }} className="card-hover shadow-md">
                <Plus className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Add Transaction</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 sm:py-8 space-y-6 sm:space-y-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          <SummaryCard
            title="Total Income"
            amount={summary.income}
            icon={TrendingUp}
            variant="income"
          />
          <SummaryCard
            title="Total Expenses"
            amount={summary.expenses}
            icon={TrendingDown}
            variant="expense"
          />
          <SummaryCard
            title="Available Balance"
            amount={summary.balance}
            icon={DollarSign}
            variant="balance"
            highlighted={highlightedBalance}
          />
        </div>

        {/* AI Insights */}
        <AIInsights transactions={transactions} />

        {/* Charts */}
        <div id="charts-section" className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <ExpenseChart transactions={transactions} />
          <IncomeExpenseChart transactions={transactions} />
        </div>

        <TrendChart transactions={transactions} />

        {/* Smart Search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by amount, category, or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 input-focus"
            />
          </div>
          {searchQuery && (
            <Button variant="outline" onClick={() => setSearchQuery('')} className="btn-transition">
              Clear
            </Button>
          )}
          {transactions.length > 0 && (
            <Button variant="outline" onClick={handleExportCSV} className="btn-transition">
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
          )}
        </div>

        {/* Transactions */}
        <TransactionList
          transactions={filteredTransactions}
          onDelete={handleDeleteTransaction}
          highlightCategory={filterCategory}
        />
      </main>

      {/* Transaction Form Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Transaction</DialogTitle>
          </DialogHeader>
          <TransactionForm
            onSubmit={handleAddTransaction}
            onCancel={() => {
              setIsFormOpen(false);
              setFormInitialData(undefined);
            }}
            initialData={formInitialData}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Index;
