export type CityResult = {
  id: number;
  name: string;
  admin1: string;
  country: string;
  latitude: number;
  longitude: number;
};

export type CurrentWeather = {
  temperature: number;
  windspeed: number;
  weathercode: number;
};

export type HourlyWeather = {
  time: string[];
  temperature_2m: number[];
  windspeed_10m: number[];
  weathercode: number[];
};

export type DailyWeather = {
  time: string[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  weathercode: number[];
};

export type LocationInfo = {
  city: string;
  region: string;
  country: string;
};
