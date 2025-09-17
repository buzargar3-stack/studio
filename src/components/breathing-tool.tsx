'use client';

import * as React from 'react';
import * as Tone from 'tone';
import { Bell, Music, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { BreathingCircle } from './breathing-circle';
import { RelaxationRating } from './relaxation-rating';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';


const BREATHING_MODES = {
  '4-7-8': {
    name: '4-7-8 Breathing',
    description: 'Inhale 4s, Hold 7s, Exhale 8s. Excellent for calming down and falling asleep.',
    sequence: [
      { name: 'Inhale', duration: 4 },
      { name: 'Hold', duration: 7 },
      { name: 'Exhale', duration: 8 },
    ],
  },
  box: {
    name: 'Box Breathing',
    description: 'Inhale 4s, Hold 4s, Exhale 4s, Hold 4s. Great for focus and stress management.',
    sequence: [
      { name: 'Inhale', duration: 4 },
      { name: 'Hold', duration: 4 },
      { name: 'Exhale', duration: 4 },
      { name: 'Hold', duration: 4 },
    ],
  },
  equal: {
    name: 'Equal Breathing',
    description: 'Inhale 5s, Exhale 5s. Simple and effective for balancing the nervous system.',
    sequence: [
      { name: 'Inhale', duration: 5 },
      { name: 'Exhale', duration: 5 },
    ],
  },
};

export type BreathingMode = keyof typeof BREATHING_MODES;
export type BreathingSettings = {
  mode: BreathingMode;
  duration: number;
  bellSound: boolean;
  natureSound: boolean;
};
type SessionState = 'configuring' | 'pre-rating' | 'running' | 'paused' | 'post-rating' | 'summary';

export function BreathingTool({ initialSettings }: { initialSettings: BreathingSettings | null }) {
  const [sessionState, setSessionState] = React.useState<SessionState>('configuring');
  const [settings, setSettings] = React.useState<BreathingSettings>({
    mode: 'box',
    duration: 1,
    bellSound: true,
    natureSound: false,
  });

  const [totalTimeLeft, setTotalTimeLeft] = React.useState(0);
  const [phaseIndex, setPhaseIndex] = React.useState(0);
  const [phaseTimeLeft, setPhaseTimeLeft] = React.useState(0);
  
  const [ratings, setRatings] = React.useState<{ before: number | null; after: number | null }>({ before: null, after: null });

  const intervalRef = React.useRef<NodeJS.Timeout | null>(null);
  const audioRef = React.useRef<{ bell?: Tone.MetalSynth, wind?: Tone.NoiseSynth }>({});
  const { toast } = useToast();

  React.useEffect(() => {
    if (initialSettings) {
      setSettings(initialSettings);
      toast({
        title: "Recommendation Applied!",
        description: `Session set to ${BREATHING_MODES[initialSettings.mode].name} for ${initialSettings.duration} minute(s).`,
      });
    }
  }, [initialSettings, toast]);

  React.useEffect(() => {
    const bell = new Tone.MetalSynth({
        frequency: 250,
        envelope: { attack: 0.001, decay: 0.1, release: 0.1 },
        harmonicity: 3.1,
        modulationIndex: 32,
        resonance: 4000,
        octaves: 1.5,
    }).toDestination();
    const wind = new Tone.NoiseSynth({
        noise: { type: 'brown' },
        envelope: { attack: 5, decay: 2, sustain: 0.2 },
    }).toDestination();
    audioRef.current = { bell, wind };

    return () => {
        bell.dispose();
        wind.dispose();
    }
  }, []);

  const stopTimer = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const startTimer = () => {
    stopTimer();
    intervalRef.current = setInterval(() => {
        setTotalTimeLeft(prev => prev - 1);
        setPhaseTimeLeft(prev => prev - 1);
    }, 1000);
  }

  React.useEffect(() => {
    if (sessionState !== 'running') return;
    
    if (totalTimeLeft <= 0) {
        setSessionState('post-rating');
        stopTimer();
        if (settings.natureSound) audioRef.current.wind?.triggerRelease();
        return;
    }

    if (phaseTimeLeft <= 0) {
        setPhaseIndex(prev => {
            const sequence = BREATHING_MODES[settings.mode].sequence;
            const newIndex = (prev + 1) % sequence.length;
            setPhaseTimeLeft(sequence[newIndex].duration);
            if (settings.bellSound) audioRef.current.bell?.triggerAttackRelease("C5", "8n");
            return newIndex;
        });
    }
  }, [totalTimeLeft, phaseTimeLeft, sessionState, settings, audioRef]);
  

  const handleStartSession = (rating: number) => {
    setRatings({ ...ratings, before: rating });
    const sequence = BREATHING_MODES[settings.mode].sequence;
    setTotalTimeLeft(settings.duration * 60);
    setPhaseIndex(0);
    setPhaseTimeLeft(sequence[0].duration);
    setSessionState('running');
    if (settings.natureSound) audioRef.current.wind?.triggerAttack();
    if (settings.bellSound) audioRef.current.bell?.triggerAttackRelease("C5", "8n", Tone.now());
    startTimer();
  };

  const handlePause = () => {
    setSessionState('paused');
    stopTimer();
    if (settings.natureSound) audioRef.current.wind?.triggerRelease();
  };

  const handleResume = () => {
    setSessionState('running');
    startTimer();
    if (settings.natureSound) audioRef.current.wind?.triggerAttack();
  };

  const handleReset = () => {
    stopTimer();
    setSessionState('configuring');
    setRatings({ before: null, after: null });
    if (settings.natureSound) audioRef.current.wind?.triggerRelease();
  };

  const handleFinishSession = (rating: number) => {
    setRatings(prev => ({ ...prev, after: rating }));
    setSessionState('summary');
  }

  const renderContent = () => {
    switch (sessionState) {
      case 'configuring':
        return (
          <Card className="w-full max-w-lg">
            <CardHeader>
              <CardTitle>Session Settings</CardTitle>
              <CardDescription>Customize your breathing exercise.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label className="text-base font-medium">Breathing Mode</Label>
                <RadioGroup value={settings.mode} onValueChange={(v: string) => setSettings(s => ({ ...s, mode: v as BreathingMode }))} className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {Object.keys(BREATHING_MODES).map(key => (
                    <Label key={key} htmlFor={key} className={cn("flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-primary")}>
                      <RadioGroupItem value={key} id={key} className="sr-only" />
                      <p className="font-semibold">{BREATHING_MODES[key as BreathingMode].name}</p>
                    </Label>
                  ))}
                </RadioGroup>
                <p className="mt-2 text-sm text-muted-foreground">{BREATHING_MODES[settings.mode].description}</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="duration" className="text-base font-medium">Session Duration: {settings.duration} min</Label>
                <Slider id="duration" min={1} max={10} step={1} value={[settings.duration]} onValueChange={([v]) => setSettings(s => ({ ...s, duration: v }))} />
              </div>
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="flex items-center space-x-3">
                  <Bell className="h-5 w-5 text-primary" />
                  <Label htmlFor="bell-sound">Transition Bell</Label>
                </div>
                <Switch id="bell-sound" checked={settings.bellSound} onCheckedChange={c => setSettings(s => ({ ...s, bellSound: c }))} />
              </div>
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="flex items-center space-x-3">
                  <Music className="h-5 w-5 text-primary" />
                  <Label htmlFor="nature-sound">Background Wind</Label>
                </div>
                <Switch id="nature-sound" checked={settings.natureSound} onCheckedChange={c => setSettings(s => ({ ...s, natureSound: c }))} />
              </div>
            </CardContent>
            <CardFooter>
              <Button size="lg" className="w-full" onClick={() => setSessionState('pre-rating')}>Start Session</Button>
            </CardFooter>
          </Card>
        );

      case 'pre-rating':
        return (
          <RelaxationRating 
            title="Before we begin..."
            description="How are you feeling right now?"
            onSelect={handleStartSession}
            buttonText="Begin Breathing"
          />
        );
        
      case 'running':
      case 'paused':
        const sequence = BREATHING_MODES[settings.mode].sequence;
        const currentPhase = sequence[phaseIndex];
        const minutes = Math.floor(totalTimeLeft / 60);
        const seconds = totalTimeLeft % 60;

        return (
          <div className="flex w-full flex-col items-center gap-8">
            <BreathingCircle
              phaseName={currentPhase.name}
              phaseDuration={currentPhase.duration}
              isAnimating={sessionState === 'running'}
              phaseTimeLeft={phaseTimeLeft}
            />
            <div className="text-center">
              <p className="text-muted-foreground">Total Time Remaining</p>
              <p className="text-2xl font-bold tabular-nums">{`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`}</p>
            </div>
            <div className="flex gap-4">
              {sessionState === 'running' ? (
                <Button variant="outline" size="lg" className="rounded-full w-24 h-24" onClick={handlePause}><Pause className="h-8 w-8" /></Button>
              ) : (
                <Button size="lg" className="rounded-full w-24 h-24" onClick={handleResume}><Play className="h-8 w-8" /></Button>
              )}
              <Button variant="ghost" size="lg" className="rounded-full w-24 h-24" onClick={handleReset}><RotateCcw className="h-8 w-8" /></Button>
            </div>
          </div>
        );
      
      case 'post-rating':
        return (
            <RelaxationRating 
                title="Session Complete!"
                description="How are you feeling now?"
                onSelect={handleFinishSession}
                buttonText="View Summary"
                previousRating={ratings.before}
            />
        );

      case 'summary':
        const ratingMap: Record<number, {emoji: string, label: string}> = {
            1: { emoji: '😟', label: 'Stressed' },
            2: { emoji: '😐', label: 'Neutral' },
            3: { emoji: '🙂', label: 'Relaxed' },
        }
        return (
            <Card className="w-full max-w-md text-center">
                <CardHeader>
                    <CardTitle>Well Done!</CardTitle>
                    <CardDescription>You've completed your breathing session.</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col items-center gap-2 rounded-lg border p-4">
                        <p className="text-sm text-muted-foreground">Before</p>
                        <p className="text-6xl">{ratingMap[ratings.before!]?.emoji}</p>
                        <p className="font-medium">{ratingMap[ratings.before!]?.label}</p>
                    </div>
                    <div className="flex flex-col items-center gap-2 rounded-lg border p-4 bg-primary/10">
                        <p className="text-sm text-muted-foreground">After</p>
                        <p className="text-6xl">{ratingMap[ratings.after!]?.emoji}</p>
                        <p className="font-medium">{ratingMap[ratings.after!]?.label}</p>
                    </div>
                </CardContent>
                <CardFooter>
                    <Button size="lg" className="w-full" onClick={handleReset}>Start Another Session</Button>
                </CardFooter>
            </Card>
        );

      default:
        return null;
    }
  };

  return <div className="flex w-full justify-center">{renderContent()}</div>;
}
