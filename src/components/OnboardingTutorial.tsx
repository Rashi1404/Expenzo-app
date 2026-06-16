import { useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, X, DollarSign, TrendingUp, Mic } from 'lucide-react';

interface OnboardingTutorialProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const slides = [
  {
    icon: DollarSign,
    title: 'Track Your Finances',
    description: 'Easily add income and expenses to keep track of where your money goes. Categorize transactions for better insights.',
  },
  {
    icon: TrendingUp,
    title: 'Set Budgets & Goals',
    description: 'Create monthly budgets for different categories. Get alerts when you\'re approaching your limits.',
  },
  {
    icon: Mic,
    title: 'Voice Commands',
    description: 'Use voice commands to quickly add transactions. Just say "Add expense 50 for food" and we\'ll handle the rest!',
  },
];

export function OnboardingTutorial({ open, onOpenChange }: OnboardingTutorialProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      onOpenChange(false);
    }
  };

  const handlePrev = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const handleClose = () => {
    setCurrentSlide(0);
    onOpenChange(false);
  };

  const slide = slides[currentSlide];
  const Icon = slide.icon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl p-0 gap-0">
        <button
          onClick={handleClose}
          className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground z-10"
        >
          <X className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </button>

        <div className="flex flex-col items-center justify-center p-12 text-center min-h-[400px]">
          <div className="mb-6">
            <Icon className="h-20 w-20 text-primary" />
          </div>
          <h2 className="text-3xl font-bold mb-4">{slide.title}</h2>
          <p className="text-lg text-muted-foreground max-w-md mb-8">
            {slide.description}
          </p>
          
          <div className="flex items-center gap-2 mb-8">
            {slides.map((_, index) => (
              <div
                key={index}
                className={`h-2 w-2 rounded-full transition-all ${
                  index === currentSlide ? 'bg-primary w-8' : 'bg-muted'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-3">
            {currentSlide > 0 && (
              <Button variant="outline" onClick={handlePrev}>
                <ChevronLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>
            )}
            <Button onClick={handleNext}>
              {currentSlide < slides.length - 1 ? (
                <>
                  Next
                  <ChevronRight className="h-4 w-4 ml-2" />
                </>
              ) : (
                'Get Started'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
