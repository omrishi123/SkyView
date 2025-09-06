"use client";

import { useState, useEffect, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import type { WeatherData, Location } from "@/types/weather";
import type { WeatherSummaryOutput } from "@/ai/flows/weather-summary-flow";
import { getWeatherData } from "@/lib/weather-data";
import { getWeatherSummary } from "@/ai/flows/weather-summary-flow";
import Header from "@/components/skyview/Header";
import CurrentWeather from "@/components/skyview/CurrentWeather";
import HourlyForecast from "@/components/skyview/HourlyForecast";
import DailyForecast from "@/components/skyview/DailyForecast";
import WeatherDetails from "@/components/skyview/WeatherDetails";
import AiSummary from "@/components/skyview/AiSummary";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const [location, setLocation] = useState<Location | null>(null);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [aiSummary, setAiSummary] = useState<WeatherSummaryOutput | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [savedLocations, setSavedLocations] = useState<Location[]>([]);
  const { toast } = useToast();

  const fetchWeather = useCallback(
    async (loc: Location) => {
      setIsLoading(true);
      setIsAiLoading(true);
      setWeatherData(null);
      setAiSummary(null);

      try {
        const data = await getWeatherData(loc);
        setWeatherData(data);
        setLocation(data.location);

        // Fetch AI summary after getting weather data
        getWeatherSummary(data).then(setAiSummary).finally(() => setIsAiLoading(false));

      } catch (error) {
        console.error("Fetch weather error:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description:
            error instanceof Error
              ? error.message
              : "An unknown error occurred.",
        });
        setLocation(loc);
        setWeatherData(null);
        setAiSummary(null);
        setIsAiLoading(false);
      } finally {
        setIsLoading(false);
      }
    },
    [toast]
  );

  const handleGeolocation = useCallback(
    (fallback: boolean = false) => {
      if (navigator.geolocation) {
        setIsLoading(true);
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            fetchWeather({ lat: latitude, lon: longitude, city: "Current Location", country: "" });
          },
          (error) => {
            setIsLoading(false);
            toast({
              variant: "destructive",
              title: "Geolocation Error",
              description:
                "Could not get your location. Please allow location access or search for a city manually.",
            });
            if (fallback) fetchWeather({ city: "New York", country: "US" });
          },
          { enableHighAccuracy: true }
        );
      } else {
        toast({
          variant: "destructive",
          title: "Unsupported",
          description: "Geolocation is not supported by your browser.",
        });
        if (fallback) fetchWeather({ city: "New York", country: "US" });
      }
    },
    [fetchWeather, toast]
  );

  useEffect(() => {
    let locations: Location[] = [];
    try {
      const storedLocations = localStorage.getItem("savedLocations");
      if (storedLocations) {
        locations = JSON.parse(storedLocations);
        setSavedLocations(locations);
      }
    } catch (error) {
      console.error(
        "Failed to parse saved locations from localStorage",
        error
      );
    }

    if (locations.length > 0) {
      fetchWeather(locations[0]);
    } else {
      handleGeolocation(true); // Pass true to enable fallback
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLocationSearch = (searchQuery: string) => {
    if (searchQuery.trim()) {
      const parts = searchQuery.split(",").map((s) => s.trim());
      const city = parts[0];
      const country = parts.length > 1 ? parts[1] : "";
      fetchWeather({ city, country: country || "" });
    }
  };

  const isLocationSaved = (loc: Location | null) => {
    if (!loc) return false;
    return savedLocations.some(
      (saved) =>
        saved.city.toLowerCase() === loc.city.toLowerCase() &&
        saved.country.toLowerCase() === loc.country.toLowerCase()
    );
  };

  const toggleSaveLocation = (loc: Location) => {
    let updatedLocations;
    if (isLocationSaved(loc)) {
      updatedLocations = savedLocations.filter(
        (saved) =>
          saved.city.toLowerCase() !== loc.city.toLowerCase() ||
          saved.country.toLowerCase() !== loc.country.toLowerCase()
      );
      toast({
        title: "Location removed",
        description: `${loc.city} has been removed from your saved locations.`,
      });
    } else {
      const locationToSave = weatherData?.location || loc;
      if (
        locationToSave.city !== "Current Location" &&
        !isLocationSaved(locationToSave)
      ) {
        updatedLocations = [...savedLocations, locationToSave];
        toast({
          title: "Location saved",
          description: `${locationToSave.city} has been added to your saved locations.`,
        });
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
          onGeolocate={() => handleGeolocation(false)}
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
                 <AiSummary summary={aiSummary} isLoading={isAiLoading} />
              </div>
              <div className="md:col-span-2">
                <HourlyForecast data={weatherData.hourly} />
              </div>
              <DailyForecast data={weatherData.daily} />
              <WeatherDetails
                humidity={weatherData.current.humidity}
                windSpeed={weatherData.current.windSpeed}
                pressure={weatherData.current.pressure}
                visibility={weatherData.current.visibility}
              />
            </div>
            <footer className="text-center text-xs text-muted-foreground mt-4">
              Weather data provided by OpenWeatherMap.
            </footer>
          </>
        ) : (
          <div className="text-center py-10">
            <p>
              Could not fetch weather data. Please search for a location or use
              the geolocation button to begin.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
