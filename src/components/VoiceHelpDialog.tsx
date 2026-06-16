import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { HelpCircle } from 'lucide-react';

interface VoiceHelpDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function VoiceHelpDialog({ open, onOpenChange }: VoiceHelpDialogProps) {
  const commands = [
    { command: 'Add expense [amount] for [category]', example: 'Add expense 50 for food' },
    { command: 'Add income [amount]', example: 'Add income 1000' },
    { command: 'Show budget', example: 'Show budget' },
    { command: 'What did I spend on [category]?', example: 'What did I spend on food?' },
    { command: 'How much money do I have?', example: 'How much money do I have?' },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {!open && (
        <DialogTrigger asChild>
          <Button variant="ghost" size="icon">
            <HelpCircle className="h-5 w-5" />
          </Button>
        </DialogTrigger>
      )}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Voice Commands</DialogTitle>
          <DialogDescription>
            Use these voice commands to interact with Expenzo
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {commands.map((cmd, index) => (
            <div key={index} className="space-y-1">
              <p className="font-medium">{cmd.command}</p>
              <p className="text-sm text-muted-foreground">Example: "{cmd.example}"</p>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
