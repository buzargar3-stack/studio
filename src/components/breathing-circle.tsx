'use client';

import { cn } from '@/lib/utils';

type BreathingCircleProps = {
  phaseName: string;
  phaseDuration: number;
  isAnimating: boolean;
  phaseTimeLeft: number;
};

export function BreathingCircle({
  phaseName,
  phaseDuration,
  isAnimating,
  phaseTimeLeft,
}: BreathingCircleProps) {
  const isHolding = phaseName.toLowerCase().includes('hold');
  const scale = isAnimating && !isHolding && phaseName.toLowerCase().includes('inhale') ? 1.5 : 1;
  const animationDuration = isAnimating ? `${phaseDuration}s` : '0s';

  return (
    <div className="relative flex h-64 w-64 items-center justify-center sm:h-80 sm:w-80">
      <div
        className={cn(
          'absolute h-full w-full rounded-full bg-primary/20 transition-transform ease-linear',
          { 'animate-pulse-slow': isHolding && isAnimating }
        )}
        style={{
          transform: `scale(${scale})`,
          transitionDuration: animationDuration,
        }}
      />
      <div className="z-10 flex h-[75%] w-[75%] items-center justify-center rounded-full bg-background shadow-lg">
        <div className="text-center">
          <p className="text-4xl font-bold tabular-nums text-primary sm:text-5xl">
            {phaseTimeLeft}
          </p>
          <p className="text-lg font-medium uppercase tracking-widest text-muted-foreground sm:text-xl">
            {phaseName}
          </p>
        </div>
      </div>
    </div>
  );
}
