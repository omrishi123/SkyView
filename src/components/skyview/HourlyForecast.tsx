"use client";

import type { HourlyForecastItem } from "@/types/weather";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import WeatherIcon from "./WeatherIcon";

interface HourlyForecastProps {
  data: HourlyForecastItem[];
}

const HourlyForecast = ({ data }: HourlyForecastProps) => {
  const formatTime = (timestamp: number) =>
    new Date(timestamp).toLocaleTimeString([], { hour: "numeric", hour12: true });

  return (
    <Card className="bg-card/60 backdrop-blur-sm border-border/20 shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline text-lg sm:text-xl">Hourly Forecast</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea>
          <div className="flex space-x-4 pb-4">
            {data.map((item, index) => (
              <div
                key={index}
                className="flex flex-col items-center justify-between gap-2 p-2 rounded-lg min-w-[50px] sm:min-w-[60px]"
              >
                <p className="text-xs sm:text-sm text-muted-foreground">{index === 0 ? "Now" : formatTime(item.time)}</p>
                <WeatherIcon condition={item.condition} className="w-7 h-7 sm:w-8 sm-h-8" />
                <p className="font-bold text-base sm:text-lg">{Math.round(item.temp)}°</p>
              </div>
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default HourlyForecast;
