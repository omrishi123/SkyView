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
      setLocation(loc);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description:
          error instanceof Error ? error.message : "An unknown error occurred.",
      });
      // Don't clear old data on error, so the user can still see it
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    // Load default or first saved location on initial load
    const initialLocation = savedLocations.length > 0 ? savedLocations[0] : location;
    fetchWeather(initialLocation);
  }, [fetchWeather, savedLocations]); // Depends on savedLocations to run after they are loaded

  const handleLocationSearch = (searchQuery: string) => {
    if (searchQuery.trim()) {
      // In a real app, you'd geocode this. Here we'll simulate it.
      const [city, country] = searchQuery.split(",").map((s) => s.trim());
      fetchWeather({ city, country: country || "US" });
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
        }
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
      (saved) => saved.city.toLowerCase() === loc.city.toLowerCase()
    );
  };

  const toggleSaveLocation = (loc: Location) => {
    let updatedLocations;
    if (isLocationSaved(loc)) {
      updatedLocations = savedLocations.filter(
        (saved) => saved.city.toLowerCase() !== loc.city.toLowerCase()
      );
      toast({ title: "Location removed", description: `${loc.city} has been removed from your saved locations.`})
    } else {
      updatedLocations = [...savedLocations, loc];
       toast({ title: "Location saved", description: `${loc.city} has been added to your saved locations.`})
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
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        <main className="lg:col-span-3">
          <Header
            onSearch={handleLocationSearch}
            onGeolocate={handleGeolocation}
            savedLocations={savedLocations}
            onSelectSaved={fetchWeather}
          />
        </main>

        {isLoading ? (
          <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Skeleton className="h-48 lg:col-span-4" />
            <Skeleton className="h-40 lg:col-span-4" />
            <Skeleton className="h-64 lg:col-span-4" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
        ) : weatherData ? (
          <>
            <div className="lg:col-span-3">
              <CurrentWeather
                data={weatherData.current}
                location={location}
                isSaved={isLocationSaved(location)}
                onToggleSave={toggleSaveLocation}
              />
            </div>
            <div className="lg:col-span-3">
              <HourlyForecast data={weatherData.hourly} />
            </div>
            <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="md:col-span-2 lg:col-span-2">
                 <DailyForecast data={weatherData.daily} />
              </div>
              <div className="md:col-span-2 lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <WeatherDetails
                  humidity={weatherData.current.humidity}
                  windSpeed={weatherData.current.windSpeed}
                  pressure={weatherData.current.pressure}
                  visibility={weatherData.current.visibility}
                />
              </div>
            </div>
             <div className="lg:col-span-3 text-center text-sm text-muted-foreground mt-4">
              <p>Weather data is simulated. For a real application, integrate a live weather API in <code>src/lib/weather-data.ts</code>.</p>
            </div>
          </>
        ) : (
           <div className="lg:col-span-3 text-center py-10">
              <p>Could not fetch weather data. Please try again later.</p>
           </div>
        )}
      </div>
    </div>
  );
}
