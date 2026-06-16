import { useState, useEffect, useCallback } from 'react';
import { VoiceStatus, VoiceCommand } from '@/types/finance';

export function useVoiceCommands(onCommand: (command: VoiceCommand) => void) {
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>('idle');
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = false;
      recognitionInstance.lang = 'en-US';

      recognitionInstance.onstart = () => {
        setVoiceStatus('listening');
      };

      recognitionInstance.onresult = (event: any) => {
        setVoiceStatus('processing');
        const transcript = event.results[0][0].transcript.toLowerCase();
        processVoiceCommand(transcript);
      };

      recognitionInstance.onerror = () => {
        setVoiceStatus('idle');
      };

      recognitionInstance.onend = () => {
        setVoiceStatus('idle');
      };

      setRecognition(recognitionInstance);
    }
  }, []);

  const processVoiceCommand = (transcript: string) => {
    // "Add expense [amount] for [category]"
    const expenseMatch = transcript.match(/add expense (\d+(?:\.\d+)?)(?: (?:for|to))? (\w+)/i);
    if (expenseMatch) {
      onCommand({
        action: 'add-expense',
        params: {
          amount: parseFloat(expenseMatch[1]),
          category: expenseMatch[2],
        },
      });
      return;
    }

    // "Add income [amount]"
    const incomeMatch = transcript.match(/add income (\d+(?:\.\d+)?)/i);
    if (incomeMatch) {
      onCommand({
        action: 'add-income',
        params: {
          amount: parseFloat(incomeMatch[1]),
        },
      });
      return;
    }

    // "Show budget"
    if (transcript.includes('show budget')) {
      onCommand({ action: 'show-budget' });
      return;
    }

    // "What did I spend on [category]"
    const categoryMatch = transcript.match(/what did i spend on (\w+)/i);
    if (categoryMatch) {
      onCommand({
        action: 'filter-category',
        params: { category: categoryMatch[1] },
      });
      return;
    }

    // "How much money do I have"
    if (transcript.includes('how much money') || transcript.includes('balance')) {
      onCommand({ action: 'show-balance' });
      return;
    }
  };

  const startListening = useCallback(() => {
    if (recognition) {
      recognition.start();
    }
  }, [recognition]);

  const stopListening = useCallback(() => {
    if (recognition) {
      recognition.stop();
    }
  }, [recognition]);

  return { voiceStatus, startListening, stopListening, isSupported: !!recognition };
}
