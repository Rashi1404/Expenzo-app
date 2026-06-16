import { Mic, MicOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { VoiceStatus } from '@/types/finance';
import { cn } from '@/lib/utils';

interface VoiceButtonProps {
  status: VoiceStatus;
  onStart: () => void;
  onStop: () => void;
  isSupported: boolean;
}

export function VoiceButton({ status, onStart, onStop, isSupported }: VoiceButtonProps) {
  if (!isSupported) return null;

  const isListening = status === 'listening';

  return (
    <div className="flex items-center gap-2">
      <Button
        onClick={isListening ? onStop : onStart}
        variant={isListening ? 'destructive' : 'outline'}
        size="icon"
        className={cn(
          'relative',
          isListening && 'animate-pulse'
        )}
      >
        {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
      </Button>
      <span className="text-sm text-muted-foreground">
        {status === 'listening' && 'Listening...'}
        {status === 'processing' && 'Processing...'}
        {status === 'idle' && 'Voice commands'}
      </span>
    </div>
  );
}
