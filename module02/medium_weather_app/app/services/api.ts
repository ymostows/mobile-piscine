import { CityResult, LocationInfo, CurrentWeather, HourlyWeather, DailyWeather } from '../types';

export type WeatherData = {
  location: LocationInfo;
  current: CurrentWeather;
  hourly: HourlyWeather;
  daily: DailyWeather;
};

export async function fetchWeather(lat: number, lon: number, locationInfo: LocationInfo): Promise<WeatherData> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current_weather=true` +
    `&hourly=temperature_2m,windspeed_10m,weathercode` +
    `&daily=weathercode,temperature_2m_max,temperature_2m_min` +
    `&timezone=auto&wind_speed_unit=kmh`;

  const res = await fetch(url);
  if (!res.ok) throw new Error('API error');
  const data = await res.json();

  return {
    location: locationInfo,
    current: data.current_weather,
    hourly: data.hourly,
    daily: data.daily,
  };
}

export async function reverseGeocode(lat: number, lon: number): Promise<LocationInfo> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`;
    const res = await fetch(url, { headers: { 'Accept-Language': 'en' } });
    const data = await res.json();
    return {
      city: data.address?.city || data.address?.town || data.address?.village || data.address?.county || 'Unknown',
      region: data.address?.state || '',
      country: data.address?.country || '',
    };
  } catch {
    return { city: `${lat.toFixed(4)}`, region: `${lon.toFixed(4)}`, country: '' };
  }
}

export async function searchCities(query: string, count = 5): Promise<CityResult[]> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=${count}&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const data = await res.json();
  return data.results || [];
}
