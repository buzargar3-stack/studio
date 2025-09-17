'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const ratings = [
  { emoji: '😟', label: 'Stressed', value: 1 },
  { emoji: '😐', label: 'Neutral', value: 2 },
  { emoji: '🙂', label: 'Relaxed', value: 3 },
];

type RelaxationRatingProps = {
  title: string;
  description: string;
  onSelect: (value: number) => void;
  buttonText: string;
  previousRating?: number | null;
};

export function RelaxationRating({
  title,
  description,
  onSelect,
  buttonText,
  previousRating,
}: RelaxationRatingProps) {
  const [selectedValue, setSelectedValue] = useState<number | null>(null);

  return (
    <Card className="w-full max-w-md text-center">
      <CardHeader>
        <CardTitle className="text-2xl">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
        {previousRating && (
          <div className="pt-4">
            <p className="text-sm text-muted-foreground">Before, you felt:</p>
            <p className="text-4xl">
              {ratings.find(r => r.value === previousRating)?.emoji}
            </p>
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className="flex justify-center gap-4 sm:gap-6">
          {ratings.map(rating => (
            <div key={rating.value} className="flex flex-col items-center gap-2">
              <button
                onClick={() => setSelectedValue(rating.value)}
                className={`flex h-20 w-20 items-center justify-center rounded-full text-5xl transition-all duration-200 sm:h-24 sm:w-24 ${
                  selectedValue === rating.value
                    ? 'bg-accent/50 scale-110 ring-2 ring-accent'
                    : 'bg-muted/50 hover:scale-105'
                }`}
                aria-pressed={selectedValue === rating.value}
                aria-label={rating.label}
              >
                {rating.emoji}
              </button>
              <span className="text-sm font-medium text-muted-foreground">{rating.label}</span>
            </div>
          ))}
        </div>
        <Button
          onClick={() => selectedValue && onSelect(selectedValue)}
          disabled={!selectedValue}
          className="mt-8 w-full"
          size="lg"
        >
          {buttonText}
        </Button>
      </CardContent>
    </Card>
  );
}
