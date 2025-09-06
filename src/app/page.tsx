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
  const [location, setLocation] = useState<Location | null>(null);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [savedLocations, setSavedLocations] = useState<Location[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    try {
      const storedLocations = localStorage.getItem("savedLocations");
      if (storedLocations) {
        setSavedLocations(JSON.parse(storedLocations));
      } else {
        // If no saved locations, geolocate immediately
        handleGeolocation();
      }
    } catch (error) {
      console.error("Failed to parse saved locations from localStorage", error);
       handleGeolocation(); // Fallback to geolocation on error
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchWeather = useCallback(async (loc: Location) => {
    setIsLoading(true);
    try {
      const data = await getWeatherData(loc);
      setWeatherData(data);
      setLocation(data.location);
    } catch (error) {
      console.error("Fetch weather error:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description:
          error instanceof Error ? error.message : "An unknown error occurred.",
      });
      setWeatherData(null); // Clear weather data on error
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    if (savedLocations.length > 0 && !location) {
        fetchWeather(savedLocations[0]);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedLocations]); // Run only when savedLocations are loaded

  const handleLocationSearch = (searchQuery: string) => {
    if (searchQuery.trim()) {
      const parts = searchQuery.split(",").map((s) => s.trim());
      const city = parts[0];
      const country = parts.length > 1 ? parts[1] : "";
      fetchWeather({ city, country: country || "" });
    }
  };

  const handleGeolocation = useCallback(() => {
    if (navigator.geolocation) {
      setIsLoading(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            // Use AI to get city from coordinates
            const locationInfo = await getCityFromCoords({ lat: latitude, lon: longitude });
            fetchWeather({
              lat: latitude,
              lon: longitude,
              ...locationInfo
            });
          } catch (error) {
             toast({
              variant: "destructive",
              title: "Location Error",
              description: "Could not determine city from your location.",
            });
            setIsLoading(false);
          }
        },
        (error) => {
          setIsLoading(false);
          toast({
            variant: "destructive",
            title: "Geolocation Error",
            description: "Could not get your location. Please allow location access or search for a city manually.",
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
  }, [fetchWeather, toast]);

  const isLocationSaved = (loc: Location | null) => {
    if (!loc) return false;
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
      if (!isLocationSaved(locationToSave)) {
         updatedLocations = [...savedLocations, locationToSave];
         toast({ title: "Location saved", description: `${locationToSave.city} has been added to your saved locations.`})
      } else {
        updatedLocations = savedLocations;
      }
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
          <>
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
            <footer className="text-center text-xs text-muted-foreground mt-4">
              Weather data is simulated. For a real application, connect to a live weather data provider.
            </footer>
          </>
        ) : (
           <div className="text-center py-10">
              <p>Could not fetch weather data. Please search for a location or use the geolocation button to begin.</p>
           </div>
        )}
      </div>
    </div>
  );
}
