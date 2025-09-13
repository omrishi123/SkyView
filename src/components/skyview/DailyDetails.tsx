"use client";

import { X, Droplets, Wind, Gauge, Eye, Umbrella, Sunrise, Sunset, Thermometer } from "lucide-react";
import type { DailyForecastItem } from "@/types/weather";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import WeatherIcon from "./WeatherIcon";

interface DailyDetailsProps {
  day: DailyForecastItem | null;
  onClose: () => void;
}

const DetailRow = ({
  icon,
  label,
  value,
  unit,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  unit?: string;
}) => {
  const Icon = icon;
  return (
    <div className="flex items-center justify-between py-2 border-b border-border/50 last:border-b-0">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Icon className="w-4 h-4" />
        <span>{label}</span>
      </div>
      <span className="font-medium">
        {value}
        {unit && <span className="text-xs text-muted-foreground ml-1">{unit}</span>}
      </span>
    </div>
  );
};

const DailyDetails = ({ day, onClose }: DailyDetailsProps) => {
  if (!day) return null;

  const formatDate = (timestamp: number) =>
    new Date(timestamp).toLocaleDateString([], {
      weekday: "long",
      month: "long",
      day: "numeric",
    });

  return (
    <Dialog open={!!day} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-card/80 backdrop-blur-lg border-border/30">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>{formatDate(day.date)}</span>
            <DialogClose asChild>
              <button className="p-1 rounded-full hover:bg-muted">
                <X className="w-4 h-4" />
              </button>
            </DialogClose>
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-col items-center gap-2 text-center -mt-4">
            <WeatherIcon condition={day.condition} className="w-24 h-24" />
            <div className="text-4xl font-bold">
                {Math.round(day.tempMax)}°
                <span className="text-2xl text-muted-foreground">/ {Math.round(day.tempMin)}°</span>
            </div>
            <p className="text-muted-foreground capitalize text-sm">{day.condition}</p>
        </div>
        <div className="mt-4 space-y-2 text-sm">
            <DetailRow icon={Umbrella} label="Chance of Rain" value={`${day.rainProbability}%`} />
            <DetailRow icon={Droplets} label="Avg. Humidity" value={day.humidity} unit="%" />
            <DetailRow icon={Wind} label="Wind Speed" value={day.windSpeed.toFixed(1)} unit="km/h" />
            <DetailRow icon={Gauge} label="Avg. Pressure" value={day.pressure} unit="hPa" />
            <DetailRow icon={Eye} label="Avg. Visibility" value={day.visibility.toFixed(1)} unit="km" />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DailyDetails;
