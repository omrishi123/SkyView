import type { Location, WeatherData, WeatherCondition, HourlyForecastItem, DailyForecastItem } from '@/types/weather';

const API_KEY = process.env.NEXT_PUBLIC_OPENWEATHERMAP_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// Mapping from OpenWeatherMap condition codes to our WeatherCondition type
// https://openweathermap.org/weather-conditions
const mapWeatherCondition = (id: number): WeatherCondition => {
    if (id >= 200 && id < 300) return 'Thunderstorm';
    if (id >= 300 && id < 400) return 'Drizzle';
    if (id >= 500 && id < 600) return 'Rain';
    if (id >= 600 && id < 700) return 'Snow';
    if (id >= 700 && id < 800) {
        if (id === 701) return 'Mist';
        if (id === 711) return 'Smoke';
        if (id === 721) return 'Haze';
        if (id === 731 || id === 761) return 'Dust';
        if (id === 741) return 'Fog';
        return 'Haze'; // Default for atmospheric conditions
    }
    if (id === 800) return 'Clear';
    if (id > 800) return 'Clouds';
    return 'Clear'; // Default
};

const average = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;


// Main function to get all weather data
export const getWeatherData = async (location: Location): Promise<WeatherData> => {
    if (!API_KEY) {
        throw new Error("OpenWeatherMap API key is missing. Please add it to your environment variables with the NEXT_PUBLIC_ prefix.");
    }
    
    let lat: number, lon: number;
    let city: string, country: string;
    let initialCurrentWeatherData;

    if (location.lat && location.lon) {
        // This is a geolocation request. Fetch weather and get city name from coordinates.
        const weatherUrl = `${BASE_URL}/weather?lat=${location.lat}&lon=${location.lon}&appid=${API_KEY}&units=metric`;
        const weatherResponse = await fetch(weatherUrl);
        if (!weatherResponse.ok) throw new Error('Failed to fetch weather for current location.');
        const weatherData = await weatherResponse.json();
        
        initialCurrentWeatherData = weatherData; // Store the already-parsed data
        lat = weatherData.coord.lat;
        lon = weatherData.coord.lon;
        city = weatherData.name;
        country = weatherData.sys.country;
    } else {
        // This is a search request. Get coordinates for the location first.
        const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${location.city},${location.country}&limit=1&appid=${API_KEY}`;
        const geoResponse = await fetch(geoUrl);
        if (!geoResponse.ok) throw new Error('Failed to geocode location.');
        const geoData = await geoResponse.json();
        if (geoData.length === 0) throw new Error(`Location not found: "${location.city}"`);
        
        lat = geoData[0].lat;
        lon = geoData[0].lon;
        city = geoData[0].name;
        country = geoData[0].country;
    }

    // Fetch Current Weather (if not already fetched) and Forecast data in parallel
    const [currentData, forecastResponse] = await Promise.all([
        initialCurrentWeatherData ? Promise.resolve(initialCurrentWeatherData) : fetch(`${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`).then(res => {
            if (!res.ok) throw new Error('Failed to fetch current weather.');
            return res.json();
        }),
        fetch(`${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`)
    ]);

    if (!forecastResponse.ok) {
        const errorData = await forecastResponse.json();
        throw new Error(`Failed to fetch forecast: ${errorData.message}`);
    }

    const forecastData = await forecastResponse.json();

    // Process and map the data
    const current: WeatherData['current'] = {
        temp: currentData.main.temp,
        feelsLike: currentData.main.feels_like,
        tempMin: currentData.main.temp_min,
        tempMax: currentData.main.temp_max,
        pressure: currentData.main.pressure,
        humidity: currentData.main.humidity,
        visibility: currentData.visibility,
        windSpeed: currentData.wind.speed * 3.6, // m/s to km/h
        windDeg: currentData.wind.deg,
        condition: mapWeatherCondition(currentData.weather[0].id),
        description: currentData.weather[0].description,
        sunrise: currentData.sys.sunrise * 1000,
        sunset: currentData.sys.sunset * 1000,
    };

    const hourly: HourlyForecastItem[] = forecastData.list.slice(0, 8).map((item: any): HourlyForecastItem => ({
        time: item.dt * 1000,
        temp: item.main.temp,
        condition: mapWeatherCondition(item.weather[0].id),
    }));

    // Group forecast by day and calculate min/max temp and rain probability
    const dailyForecasts: { [key: string]: { temps: number[], conditions: number[], pops: number[], humidities: number[], windSpeeds: number[], pressures: number[], visibilities: number[] } } = {};
    forecastData.list.forEach((item: any) => {
        const date = new Date(item.dt * 1000).toISOString().split('T')[0];
        if (!dailyForecasts[date]) {
            dailyForecasts[date] = { temps: [], conditions: [], pops: [], humidities: [], windSpeeds: [], pressures: [], visibilities: [] };
        }
        dailyForecasts[date].temps.push(item.main.temp);
        dailyForecasts[date].conditions.push(item.weather[0].id);
        dailyForecasts[date].pops.push(item.pop); // Probability of precipitation
        dailyForecasts[date].humidities.push(item.main.humidity);
        dailyForecasts[date].windSpeeds.push(item.wind.speed);
        dailyForecasts[date].pressures.push(item.main.pressure);
        dailyForecasts[date].visibilities.push(item.visibility);
    });

    const daily: DailyForecastItem[] = Object.keys(dailyForecasts).slice(0, 7).map(dateStr => {
        const day = dailyForecasts[dateStr];
        const mostCommonConditionId = day.conditions.sort((a,b) =>
            day.conditions.filter(v => v===a).length
            - day.conditions.filter(v => v===b).length
        ).pop()!;

        return {
            date: new Date(dateStr).getTime(),
            tempMin: Math.min(...day.temps),
            tempMax: Math.max(...day.temps),
            condition: mapWeatherCondition(mostCommonConditionId),
            rainProbability: Math.round(Math.max(...day.pops) * 100),
            humidity: Math.round(average(day.humidities)),
            windSpeed: parseFloat(average(day.windSpeeds).toFixed(1)) * 3.6, // m/s to km/h
            pressure: Math.round(average(day.pressures)),
            visibility: parseFloat((average(day.visibilities) / 1000).toFixed(1)), // meters to km
        };
    });


    return {
        location: { city, country, lat, lon },
        current,
        hourly,
        daily,
    };
};
