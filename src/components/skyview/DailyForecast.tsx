"use client";

import type { DailyForecastItem } from "@/types/weather";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Umbrella } from "lucide-react";
import WeatherIcon from "./WeatherIcon";

interface DailyForecastProps {
  data: DailyForecastItem[];
}

const DailyForecast = ({ data }: DailyForecastProps) => {
  const formatDay = (timestamp: number, index: number) => {
    const date = new Date(timestamp);
    if (index === 0) {
        const today = new Date();
        if (date.getDate() === today.getDate()) return "Today";
    }
    return date.toLocaleDateString([], { weekday: "short" });
  };

  return (
    <Card className="h-full bg-card/60 backdrop-blur-sm border-border/20 shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline text-xl">Daily Forecast</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {data.map((item, index) => (
            <li
              key={item.date}
              className="flex items-center justify-between gap-4 p-2 rounded-lg hover:bg-muted/50 transition-colors"
            >
              <p className="font-bold w-12">{formatDay(item.date, index)}</p>
              <div className="flex items-center gap-2 text-sm text-accent w-16">
                <Umbrella className="w-4 h-4" />
                <span>{item.rainProbability}%</span>
              </div>
              <div className="flex-1 flex justify-center">
                <WeatherIcon condition={item.condition} className="w-8 h-8" />
              </div>
              <div className="w-24 text-right">
                <span className="font-medium">{Math.round(item.tempMax)}°</span>
                <span className="text-muted-foreground"> / {Math.round(item.tempMin)}°</span>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
};

export default DailyForecast;
