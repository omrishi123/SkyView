"use client";

import { Star, Sunrise, Sunset } from "lucide-react";
import type { CurrentWeather as CurrentWeatherType, Location } from "@/types/weather";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import WeatherIcon from "./WeatherIcon";

interface CurrentWeatherProps {
  data: CurrentWeatherType;
  location: Location;
  isSaved: boolean;
  onToggleSave: (location: Location) => void;
}

const CurrentWeather = ({ data, location, isSaved, onToggleSave }: CurrentWeatherProps) => {
  const formatTime = (timestamp: number) =>
    new Date(timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const displayLocation = location.city === 'Current Location' && !location.country
    ? 'Loading location...'
    : `${location.city}${location.country ? `, ${location.country}`: ''}`;

  const canBeSaved = location.city !== 'Current Location' || !!location.country;

  return (
    <Card className="bg-card/60 backdrop-blur-sm border-border/20 shadow-lg">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="font-headline text-lg sm:text-xl">Current Weather</CardTitle>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onToggleSave(location)}
          aria-label={isSaved ? "Remove from saved" : "Save location"}
          disabled={!canBeSaved}
        >
          <Star
            className={`w-5 h-5 transition-colors ${
              isSaved
                ? "text-accent fill-accent"
                : "text-muted-foreground hover:text-accent"
            } ${!canBeSaved ? 'cursor-not-allowed' : ''}`}
          />
        </Button>
      </CardHeader>
      <CardContent className="flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6">
        <div className="flex items-center gap-4">
          <WeatherIcon condition={data.condition} className="w-20 h-20 sm:w-32 sm:h-32" />
          <div>
            <p className="text-5xl sm:text-7xl font-bold">{Math.round(data.temp)}°</p>
            <p className="text-muted-foreground capitalize">{data.description}</p>
            <p className="font-bold text-base sm:text-lg">
              {displayLocation}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm text-center">
            <div className="font-medium text-muted-foreground">High / Low</div>
            <p>{Math.round(data.tempMax)}° / {Math.round(data.tempMin)}°</p>

            <div className="font-medium text-muted-foreground">Feels Like</div>
            <p>{Math.round(data.feelsLike)}°</p>

            <div className="flex items-center justify-center gap-2 font-medium text-muted-foreground"><Sunrise className="w-4 h-4"/> Sunrise</div>
            <p>{formatTime(data.sunrise)}</p>

            <div className="flex items-center justify-center gap-2 font-medium text-muted-foreground"><Sunset className="w-4 h-4"/> Sunset</div>
            <p>{formatTime(data.sunset)}</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default CurrentWeather;
