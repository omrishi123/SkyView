"use client";

import { useState, useEffect, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import type { WeatherData, Location } from "@/types/weather";
import { getWeatherData } from "@/lib/weather-data";
import Header from "@/components/skyview/Header";
import CurrentWeather from "@/components/skyview/CurrentWeather";
import HourlyForecast from "@/components/skyview/HourlyForecast";
import DailyForecast from "@/components/skyview/DailyForecast";
import WeatherDetails from "@/components/skyview/WeatherDetails";
import { Skeleton } from "@/components/ui/skeleton";
import { getCityFromCoords } from "@/ai/flows/location-flow";

export default function Home() {
  const [location, setLocation] = useState<Location>({
    city: "New York",
    country: "US",
  });
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [savedLocations, setSavedLocations] = useState<Location[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    try {
      const storedLocations = localStorage.getItem("savedLocations");
      if (storedLocations) {
        setSavedLocations(JSON.parse(storedLocations));
      }
    } catch (error) {
      console.error("Failed to parse saved locations from localStorage", error);
    }
  }, []);

  const fetchWeather = useCallback(async (loc: Location) => {
    setIsLoading(true);
    try {
      const data = await getWeatherData(loc);
      setWeatherData(data);
      setLocation(data.location);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description:
          error instanceof Error ? error.message : "An unknown error occurred.",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    if (savedLocations.length > 0) {
        fetchWeather(savedLocations[0]);
    } else {
        // Default to geolocation if no saved locations
        handleGeolocation();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedLocations]); // Run only when savedLocations are loaded

  const handleLocationSearch = (searchQuery: string) => {
    if (searchQuery.trim()) {
      const parts = searchQuery.split(",").map((s) => s.trim());
      const city = parts[0];
      const country = parts.length > 1 ? parts[1] : undefined;
      fetchWeather({ city, country: country || "" });
    }
  };

  const handleGeolocation = () => {
    if (navigator.geolocation) {
      setIsLoading(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { city, country } = await getCityFromCoords({
              lat: position.coords.latitude,
              lon: position.coords.longitude,
            });
            fetchWeather({
              city,
              country,
              lat: position.coords.latitude,
              lon: position.coords.longitude,
            });
          } catch (error) {
             setIsLoading(false);
             toast({
                variant: "destructive",
                title: "Could not determine location",
                description: "Please try searching for your city manually.",
             });
          }
        },
        (error) => {
          setIsLoading(false);
          toast({
            variant: "destructive",
            title: "Geolocation Error",
            description: error.message,
          });
        },
        { enableHighAccuracy: true }
      );
    } else {
      toast({
        variant: "destructive",
        title: "Unsupported",
        description: "Geolocation is not supported by your browser.",
      });
    }
  };

  const isLocationSaved = (loc: Location) => {
    return savedLocations.some(
      (saved) => saved.city.toLowerCase() === loc.city.toLowerCase() && saved.country.toLowerCase() === loc.country.toLowerCase()
    );
  };

  const toggleSaveLocation = (loc: Location) => {
    let updatedLocations;
    if (isLocationSaved(loc)) {
      updatedLocations = savedLocations.filter(
        (saved) => saved.city.toLowerCase() !== loc.city.toLowerCase() || saved.country.toLowerCase() !== loc.country.toLowerCase()
      );
      toast({ title: "Location removed", description: `${loc.city} has been removed from your saved locations.`})
    } else {
      // Use the location from the weather data to ensure it's consistent
      const locationToSave = weatherData?.location || loc;
      updatedLocations = [...savedLocations, locationToSave];
       toast({ title: "Location saved", description: `${locationToSave.city} has been added to your saved locations.`})
    }
    setSavedLocations(updatedLocations);
    try {
      localStorage.setItem("savedLocations", JSON.stringify(updatedLocations));
    } catch (error) {
      console.error("Failed to save locations to localStorage", error);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-body p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto flex flex-col gap-6">
        <Header
          onSearch={handleLocationSearch}
          onGeolocate={handleGeolocation}
          savedLocations={savedLocations}
          onSelectSaved={fetchWeather}
        />

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Skeleton className="h-60 md:col-span-2" />
            <Skeleton className="h-48 md:col-span-2" />
            <Skeleton className="h-80" />
            <div className="grid grid-cols-2 gap-6">
              <Skeleton className="h-36" />
              <Skeleton className="h-36" />
              <Skeleton className="h-36" />
              <Skeleton className="h-36" />
            </div>
          </div>
        ) : weatherData ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <CurrentWeather
                data={weatherData.current}
                location={weatherData.location}
                isSaved={isLocationSaved(weatherData.location)}
                onToggleSave={toggleSaveLocation}
              />
            </div>
            <div className="md:col-span-2">
              <HourlyForecast data={weatherData.hourly} />
            </div>
            <DailyForecast data={weatherData.daily} />
            <div className="grid grid-cols-2 gap-6">
              <WeatherDetails
                humidity={weatherData.current.humidity}
                windSpeed={weatherData.current.windSpeed}
                pressure={weatherData.current.pressure}
                visibility={weatherData.current.visibility}
              />
            </div>
          </div>
        ) : (
           <div className="text-center py-10">
              <p>Could not fetch weather data. Please search for a location to begin.</p>
           </div>
        )}
      </div>
    </div>
  );
}
