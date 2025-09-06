'use client';

import { Wand2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { WeatherSummaryOutput } from '@/ai/flows/weather-summary-flow';

interface AiSummaryProps {
  summary: WeatherSummaryOutput | null;
  isLoading: boolean;
}

const AiSummary = ({ summary, isLoading }: AiSummaryProps) => {
  return (
    <Card className="bg-card/60 backdrop-blur-sm border-border/20 shadow-lg">
      <CardHeader className="flex flex-row items-center gap-2">
        <Wand2 className="w-5 h-5 text-accent" />
        <CardTitle className="font-headline text-lg sm:text-xl">AI Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm sm:text-base">
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        ) : (
          <div>
            <h3 className="font-semibold mb-1">Summary</h3>
            <p className="text-muted-foreground">{summary?.summary || 'No summary available.'}</p>
          </div>
        )}
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ) : (
          <div>
            <h3 className="font-semibold mb-1">Outfit Suggestion</h3>
            <p className="text-muted-foreground">{summary?.outfit || 'No suggestion available.'}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AiSummary;
