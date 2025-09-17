'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Sparkles, Wand2 } from 'lucide-react';
import { z } from 'zod';
import {
  getPersonalizedRecommendation,
  type PersonalizedRecommendationOutput,
  type PersonalizedRecommendationInput,
} from '@/ai/flows/personalized-breathing-recommendation';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import type { BreathingSettings } from './breathing-tool';
import { useToast } from '@/hooks/use-toast';

const recommendationSchema = z.object({
  stressLevel: z.enum(['low', 'medium', 'high'], { required_error: 'Please select your stress level.' }),
  availableTime: z.enum(['short', 'medium', 'long'], { required_error: 'Please select your available time.' }),
  preferredBreathingType: z.enum(['calming', 'energizing', 'balancing'], { required_error: 'Please select your goal.' }),
});

type RecommendationFormValues = z.infer<typeof recommendationSchema>;

interface RecommendationToolProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onUseRecommendation: (settings: BreathingSettings) => void;
}

const modeMapping: Record<string, '4-7-8' | 'box' | 'equal'> = {
    '4-7-8 Breathing': '4-7-8',
    'Box Breathing': 'box',
    'Equal Breathing': 'equal'
};


export function RecommendationTool({ isOpen, onOpenChange, onUseRecommendation }: RecommendationToolProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [recommendation, setRecommendation] = useState<PersonalizedRecommendationOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<RecommendationFormValues>({
    resolver: zodResolver(recommendationSchema),
    defaultValues: {
      stressLevel: 'medium',
      availableTime: 'medium',
      preferredBreathingType: 'calming',
    },
  });

  const onSubmit = async (values: RecommendationFormValues) => {
    setIsLoading(true);
    setRecommendation(null);
    try {
      const result = await getPersonalizedRecommendation(values as PersonalizedRecommendationInput);
      setRecommendation(result);
    } catch (error) {
      console.error('Failed to get recommendation:', error);
      toast({
        variant: "destructive",
        title: "Oh no! Something went wrong.",
        description: "There was a problem getting your recommendation. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUseRecommendationClick = () => {
    if (!recommendation) return;

    const duration = Math.min(10, Math.max(1, parseInt(recommendation.sessionDuration, 10)));
    const mode = modeMapping[recommendation.breathingMode] || 'box';

    onUseRecommendation({ mode, duration, bellSound: true, natureSound: false });
  };
  
  const handleReset = () => {
    setRecommendation(null);
    form.reset();
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      handleReset();
    }
    onOpenChange(open);
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Sparkles className="h-6 w-6 text-accent" />
            Personalized Recommendation
          </DialogTitle>
          <DialogDescription>
            {!recommendation 
              ? "Answer a few questions to get a breathing exercise tailored for you." 
              : "Here's a session we think you'll like."}
          </DialogDescription>
        </DialogHeader>

        {!recommendation ? (
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                control={form.control}
                name="stressLevel"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>How stressed are you right now?</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger><SelectValue placeholder="Select stress level" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="availableTime"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>How much time do you have?</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger><SelectValue placeholder="Select available time" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        <SelectItem value="short">A few minutes (1-3)</SelectItem>
                        <SelectItem value="medium">Some time (4-7)</SelectItem>
                        <SelectItem value="long">Plenty of time (8-10+)</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="preferredBreathingType"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>What's your goal?</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger><SelectValue placeholder="Select your goal" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        <SelectItem value="calming">To feel calm & relaxed</SelectItem>
                        <SelectItem value="energizing">To feel energized</SelectItem>
                        <SelectItem value="balancing">To feel balanced & focused</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</>
                ) : (
                    <><Wand2 className="mr-2 h-4 w-4" /> Get My Recommendation</>
                )}
                </Button>
            </form>
            </Form>
        ) : (
            <Card className="border-0 shadow-none">
                <CardHeader className="p-0 pb-4">
                    <CardTitle className="text-xl">Your Personalized Session</CardTitle>
                    <CardDescription>{recommendation.reason}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 p-0">
                    <div className="flex justify-around text-center rounded-lg border p-4">
                        <div>
                            <p className="text-sm text-muted-foreground">Mode</p>
                            <p className="text-lg font-bold text-primary">{recommendation.breathingMode}</p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Duration</p>
                            <p className="text-lg font-bold text-primary">{recommendation.sessionDuration} min</p>
                        </div>
                    </div>
                </CardContent>
                <CardFooter className="grid grid-cols-2 gap-2 p-0 pt-4">
                    <Button variant="outline" onClick={handleReset}>Try Again</Button>
                    <Button onClick={handleUseRecommendationClick}>Use this</Button>
                </CardFooter>
            </Card>
        )}
      </DialogContent>
    </Dialog>
  );
}
