import { useMemo } from 'react';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

interface PasswordStrengthMeterProps {
  password: string;
}

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const strength = useMemo(() => {
    if (!password) return { value: 0, label: '', color: '' };
    
    let score = 0;
    if (password.length >= 8) score += 25;
    if (password.length >= 12) score += 15;
    if (/[a-z]/.test(password)) score += 15;
    if (/[A-Z]/.test(password)) score += 15;
    if (/[0-9]/.test(password)) score += 15;
    if (/[^a-zA-Z0-9]/.test(password)) score += 15;
    
    if (score < 40) return { value: score, label: 'Weak', color: 'text-destructive' };
    if (score < 70) return { value: score, label: 'Medium', color: 'text-warning' };
    return { value: score, label: 'Strong', color: 'text-success' };
  }, [password]);

  if (!password) return null;

  return (
    <div className="space-y-2">
      <Progress value={strength.value} className="h-2" />
      <p className={cn('text-sm font-medium', strength.color)}>
        Password strength: {strength.label}
      </p>
    </div>
  );
}
