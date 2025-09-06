"use client";

import type { WeatherCondition } from "@/types/weather";
import {
  Sun,
  Cloud,
  CloudRain,
  CloudDrizzle,
  CloudLightning,
  CloudSnow,
  CloudFog,
  Wind,
  Cloudy,
} from "lucide-react";

interface WeatherIconProps {
  condition: WeatherCondition;
  className?: string;
}

const WeatherIcon = ({ condition, className = "w-16 h-16" }: WeatherIconProps) => {
  const commonClasses = "text-accent drop-shadow-lg";
  const animationClass = "animate-subtle-pulse";

  switch (condition) {
    case "Clear":
      return <Sun className={`${className} ${commonClasses} ${animationClass}`} />;
    case "Clouds":
      return <Cloudy className={`${className} ${commonClasses} ${animationClass}`} />;
    case "Rain":
      return <CloudRain className={`${className} ${commonClasses} ${animationClass}`} />;
    case "Drizzle":
      return <CloudDrizzle className={`${className} ${commonClasses} ${animationClass}`} />;
    case "Thunderstorm":
      return <CloudLightning className={`${className} ${commonClasses} ${animationClass}`} />;
    case "Snow":
      return <CloudSnow className={`${className} ${commonClasses} ${animationClass}`} />;
    case "Mist":
    case "Fog":
    case "Haze":
      return <CloudFog className={`${className} ${commonClasses} ${animationClass}`} />;
    case "Smoke":
    case "Dust":
      return <Wind className={`${className} ${commonClasses} ${animationClass}`} />;
    default:
      return <Cloud className={`${className} ${commonClasses} ${animationClass}`} />;
  }
};

export default WeatherIcon;
