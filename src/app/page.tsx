'use client';

import { useState } from 'react';
import { BreathingTool, type BreathingSettings } from '@/components/breathing-tool';
import { RecommendationTool } from '@/components/recommendation-tool';
import { Button } from '@/components/ui/button';
import { Sparkles } from 'lucide-react';
import { AdSenseUnit } from '@/components/adsense-unit';

export default function Home() {
  const [isRecommendationOpen, setIsRecommendationOpen] = useState(false);
  const [recommendedSettings, setRecommendedSettings] = useState<BreathingSettings | null>(null);

  const handleUseRecommendation = (settings: BreathingSettings) => {
    setRecommendedSettings(settings);
    setIsRecommendationOpen(false);
  };

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 sm:p-6 md:p-8">
      <div className="relative flex w-full max-w-2xl flex-col items-center gap-6">
        {/* Example Ad Placement */}
        <AdSenseUnit />

        <header className="text-center">
          <h1 className="font-headline text-4xl font-bold text-foreground md:text-5xl">
            BreatheEasy
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Your personal guide to calm and focus.
          </p>
        </header>

        <BreathingTool key={JSON.stringify(recommendedSettings)} initialSettings={recommendedSettings} />

        <div className="fixed bottom-6 right-6 z-20">
          <Button onClick={() => setIsRecommendationOpen(true)} size="lg" className="rounded-full shadow-lg">
            <Sparkles className="mr-2 h-5 w-5 text-accent-foreground" />
            Get a Recommendation
          </Button>
        </div>
      </div>
      <RecommendationTool
        isOpen={isRecommendationOpen}
        onOpenChange={setIsRecommendationOpen}
        onUseRecommendation={handleUseRecommendation}
      />
    </main>
  );
}
