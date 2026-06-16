import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, TrendingUp, Mic, DollarSign } from 'lucide-react';
import { VoiceHelpDialog } from '@/components/VoiceHelpDialog';
import { OnboardingTutorial } from '@/components/OnboardingTutorial';

export default function Onboarding() {
  const navigate = useNavigate();
  const [showVoiceHelp, setShowVoiceHelp] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);

  const features = [
    {
      icon: DollarSign,
      title: "Track Transactions",
      description: "Add income and expenses with ease",
    },
    {
      icon: TrendingUp,
      title: "Set Budgets",
      description: "Create monthly budgets for each category",
    },
    {
      icon: Mic,
      title: "Voice Commands",
      description: "Control your finances hands-free",
    },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-accent/10 p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <CheckCircle2 className="h-16 w-16 text-success" />
          </div>
          <CardTitle className="text-3xl font-bold">Welcome to Expenzo!</CardTitle>
          <CardDescription className="text-lg">
            Your account is ready. Here's how to get started:
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="border-2">
                  <CardContent className="pt-6 text-center space-y-2">
                    <Icon className="h-8 w-8 mx-auto text-primary" />
                    <h3 className="font-semibold">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="space-y-3 pt-4">
            <h3 className="font-semibold text-center">Quick Start Guide</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <span className="font-bold text-primary">1.</span>
                <span>Click "Add Transaction" to record your first income or expense</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-primary">2.</span>
                <span>Set monthly budgets for categories you want to track</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-primary">3.</span>
                <span>Try voice commands by clicking the microphone icon</span>
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setShowTutorial(true)}
            >
              Quick Tutorial
            </Button>
            <Button
              className="flex-1"
              onClick={() => navigate('/')}
            >
              Get Started
            </Button>
          </div>
        </CardContent>
      </Card>

      <VoiceHelpDialog open={showVoiceHelp} onOpenChange={setShowVoiceHelp} />
      <OnboardingTutorial open={showTutorial} onOpenChange={setShowTutorial} />
    </div>
  );
}
