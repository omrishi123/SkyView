"use client";

import { Droplets, Wind, Gauge, Eye } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface WeatherDetailsProps {
  humidity: number;
  windSpeed: number;
  pressure: number;
  visibility: number;
}

const DetailCard = ({
  icon,
  title,
  value,
  unit,
}: {
  icon: React.ReactNode;
  title: string;
  value: string | number;
  unit: string;
}) => (
  <Card className="bg-card/60 backdrop-blur-sm border-border/20 shadow-lg text-center h-full flex flex-col justify-center p-2 sm:p-4">
    <CardHeader className="flex flex-row items-center justify-center space-x-2 pb-1 sm:pb-2">
      {icon}
      <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">
        {title}
      </CardTitle>
    </CardHeader>
    <CardContent className="pb-2 sm:pb-4">
      <p className="text-xl sm:text-2xl font-bold">
        {value}
        <span className="text-xs text-muted-foreground">{unit}</span>
      </p>
    </CardContent>
  </Card>
);

const WeatherDetails = ({
  humidity,
  windSpeed,
  pressure,
  visibility,
}: WeatherDetailsProps) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-2 gap-4 sm:gap-6 md:col-span-1">
      <DetailCard
        icon={<Droplets className="w-4 h-4 text-muted-foreground" />}
        title="Humidity"
        value={humidity}
        unit="%"
      />
      <DetailCard
        icon={<Wind className="w-4 h-4 text-muted-foreground" />}
        title="Wind Speed"
        value={windSpeed.toFixed(1)}
        unit=" km/h"
      />
      <DetailCard
        icon={<Gauge className="w-4 h-4 text-muted-foreground" />}
        title="Pressure"
        value={pressure}
        unit=" hPa"
      />
      <DetailCard
        icon={<Eye className="w-4 h-4 text-muted-foreground" />}
        title="Visibility"
        value={(visibility / 1000).toFixed(1)}
        unit=" km"
      />
    </div>
  );
};

export default WeatherDetails;
