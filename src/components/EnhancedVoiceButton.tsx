import { Mic, MicOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';
import { toast } from '@/hooks/use-toast';

interface EnhancedVoiceButtonProps {
  onCommand: (command: string, params?: any) => void;
}

export const EnhancedVoiceButton = ({ onCommand }: EnhancedVoiceButtonProps) => {
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.continuous = true;
      recognitionInstance.interimResults = false;
      recognitionInstance.lang = 'en-US';

      recognitionInstance.onstart = () => {
        setIsListening(true);
        toast({
          title: "Listening...",
          description: "Try: 'Add expense 500 food' or 'Show budget overview'",
        });
      };

      recognitionInstance.onresult = (event: any) => {
        const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase().trim();
        processVoiceCommand(transcript);
      };

      recognitionInstance.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        toast({
          title: "Voice Error",
          description: "Could not understand. Please try again.",
          variant: "destructive",
        });
      };

      recognitionInstance.onend = () => {
        setIsListening(false);
      };

      setRecognition(recognitionInstance);
    }
  }, []);

  const processVoiceCommand = (transcript: string) => {
    console.log('Voice command:', transcript);

    // Add transaction commands
    const addExpenseMatch = transcript.match(/add expense (\d+) ?(.+)?/);
    const addIncomeMatch = transcript.match(/add income (\d+) ?(.+)?/);
    
    if (addExpenseMatch) {
      const [, amount, category] = addExpenseMatch;
      onCommand('add_transaction', {
        type: 'expense',
        amount: parseFloat(amount),
        category: category || 'other',
      });
      speak(`Adding expense of ${amount} rupees`);
      return;
    }

    if (addIncomeMatch) {
      const [, amount, category] = addIncomeMatch;
      onCommand('add_transaction', {
        type: 'income',
        amount: parseFloat(amount),
        category: category || 'salary',
      });
      speak(`Adding income of ${amount} rupees`);
      return;
    }

    // Navigation commands
    if (transcript.includes('show budget') || transcript.includes('open budget')) {
      onCommand('navigate', '/budgets');
      speak('Opening budgets page');
      return;
    }

    if (transcript.includes('show settings') || transcript.includes('open settings')) {
      onCommand('navigate', '/settings');
      speak('Opening settings');
      return;
    }

    if (transcript.includes('show dashboard') || transcript.includes('go home')) {
      onCommand('navigate', '/');
      speak('Going to dashboard');
      return;
    }

    // Query commands
    if (transcript.includes('total expense') || transcript.includes('how much spent')) {
      onCommand('query_expenses');
      return;
    }

    if (transcript.includes('total income')) {
      onCommand('query_income');
      return;
    }

    if (transcript.includes('balance') || transcript.includes('net worth')) {
      onCommand('query_balance');
      return;
    }

    // Show charts
    if (transcript.includes('show chart') || transcript.includes('show graph')) {
      speak('Displaying financial charts');
      onCommand('show_charts');
      return;
    }

    // Financial tips
    if (transcript.includes('give tip') || transcript.includes('financial advice')) {
      onCommand('show_tips');
      return;
    }

    // Help
    if (transcript.includes('help') || transcript.includes('what can you do')) {
      speak('You can say: Add expense 500 food, Show budget overview, What is my balance, or Give me a financial tip');
      return;
    }

    toast({
      title: "Command not recognized",
      description: `"${transcript}" - Try: Add expense [amount] [category]`,
    });
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    }
  };

  const toggleListening = () => {
    if (!recognition) {
      toast({
        title: "Not Supported",
        description: "Voice commands are not supported in this browser",
        variant: "destructive",
      });
      return;
    }

    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      recognition.start();
    }
  };

  return (
    <Button
      onClick={toggleListening}
      variant={isListening ? "default" : "outline"}
      size="icon"
      className={`btn-transition ${isListening ? 'animate-pulse bg-destructive hover:bg-destructive' : ''}`}
    >
      {isListening ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
    </Button>
  );
};
