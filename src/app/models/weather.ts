export interface WeatherLocation {
  readonly id: string;
  readonly city: string;
  readonly country: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly timeZone: string;
}

export interface MapCoordinates {
  readonly latitude: number;
  readonly longitude: number;
}

export interface OpenMeteoGeocodingResult {
  readonly id: number;
  readonly name: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly country?: string;
  readonly country_code?: string;
  readonly admin1?: string;
  readonly timezone?: string;
}

export interface OpenMeteoGeocodingResponse {
  readonly results?: readonly OpenMeteoGeocodingResult[];
}

export interface BigDataCloudReverseGeocodeResponse {
  readonly city?: string;
  readonly locality?: string;
  readonly principalSubdivision?: string;
  readonly countryName?: string;
  readonly countryCode?: string;
}

export const WORLD_WEATHER_LOCATIONS: readonly WeatherLocation[] = [
  {
    id: 'hasselt',
    city: 'Hasselt',
    country: 'Belgium',
    latitude: 50.9307,
    longitude: 5.3378,
    timeZone: 'Europe/Brussels',
  },
  {
    id: 'tokyo',
    city: 'Tokyo',
    country: 'Japan',
    latitude: 35.6762,
    longitude: 139.6503,
    timeZone: 'Asia/Tokyo',
  },
  {
    id: 'new-york',
    city: 'New York',
    country: 'USA',
    latitude: 40.7128,
    longitude: -74.006,
    timeZone: 'America/New_York',
  },
  {
    id: 'sydney',
    city: 'Sydney',
    country: 'Australia',
    latitude: -33.8688,
    longitude: 151.2093,
    timeZone: 'Australia/Sydney',
  },
  {
    id: 'rio-de-janeiro',
    city: 'Rio de Janeiro',
    country: 'Brazil',
    latitude: -22.9068,
    longitude: -43.1729,
    timeZone: 'America/Sao_Paulo',
  },
];

export interface OpenMeteoCurrentResponse {
  readonly latitude: number;
  readonly longitude: number;
  readonly timezone: string;
  readonly current_units: {
    readonly time: string;
    readonly temperature_2m: string;
    readonly weather_code: string;
  };
  readonly current: {
    readonly time: string;
    readonly temperature_2m: number;
    readonly weather_code: number;
  };
}

export type MainWeatherCondition =
  | 'Clear'
  | 'Partly cloudy'
  | 'Overcast'
  | 'Fog'
  | 'Drizzle'
  | 'Rain'
  | 'Snow'
  | 'Showers'
  | 'Thunderstorm'
  | 'Unknown';

export type WeatherSymbolKey =
  | 'clear'
  | 'partly-cloudy'
  | 'overcast'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'showers'
  | 'thunderstorm'
  | 'unknown';

const WEATHER_SYMBOL_MAP: Record<MainWeatherCondition, WeatherSymbolKey> = {
  Clear: 'clear',
  'Partly cloudy': 'partly-cloudy',
  Overcast: 'overcast',
  Fog: 'fog',
  Drizzle: 'drizzle',
  Rain: 'rain',
  Snow: 'snow',
  Showers: 'showers',
  Thunderstorm: 'thunderstorm',
  Unknown: 'unknown',
};

export function getWeatherSymbolKey(condition: MainWeatherCondition): WeatherSymbolKey {
  return WEATHER_SYMBOL_MAP[condition];
}

export interface WeatherCondition {
  readonly location: WeatherLocation;
  readonly main: MainWeatherCondition;
  readonly weatherCode: number;
  readonly temperatureC: number;
  readonly observedAt: string;
  readonly timeZone: string;
}

export function mapWmoCodeToMainCondition(code: number): MainWeatherCondition {
  switch (code) {
    case 0:
      return 'Clear';
    case 1:
    case 2:
      return 'Partly cloudy';
    case 3:
      return 'Overcast';
    case 45:
    case 48:
      return 'Fog';
    case 51:
    case 53:
    case 55:
    case 56:
    case 57:
      return 'Drizzle';
    case 61:
    case 63:
    case 65:
    case 66:
    case 67:
      return 'Rain';
    case 71:
    case 73:
    case 75:
    case 77:
    case 85:
    case 86:
      return 'Snow';
    case 80:
    case 81:
    case 82:
      return 'Showers';
    case 95:
    case 96:
    case 99:
      return 'Thunderstorm';
    default:
      return 'Unknown';
  }
}

export function normalizeLongitude(lng: number): number {
  const wrapped = ((((lng + 180) % 360) + 360) % 360) - 180;
  return wrapped === -180 && lng > 0 ? 180 : wrapped;
}

export function clampLatitude(lat: number): number {
  return Math.max(-85, Math.min(85, lat));
}

export function roundCoordinate(value: number): number {
  return Math.round(value * 10000) / 10000;
}

export function formatCoordinates(latitude: number, longitude: number): string {
  const latDir = latitude >= 0 ? 'N' : 'S';
  const lngDir = longitude >= 0 ? 'E' : 'W';
  return `${Math.abs(latitude).toFixed(2)}° ${latDir}, ${Math.abs(longitude).toFixed(2)}° ${lngDir}`;
}

export function formatLocationName(location: Pick<WeatherLocation, 'city' | 'country'>): string {
  const city = location.city.trim();
  const country = location.country.trim();
  if (country && country !== city) {
    return `${city}, ${country}`;
  }
  return city;
}

export function mapGeocodingResultToLocation(result: OpenMeteoGeocodingResult): WeatherLocation {
  return {
    id: `search-${result.id}`,
    city: result.name,
    country: result.country || result.admin1 || '',
    latitude: roundCoordinate(result.latitude),
    longitude: roundCoordinate(normalizeLongitude(result.longitude)),
    timeZone: result.timezone || 'UTC',
  };
}

export function mapReverseGeocodeToLocation(
  latitude: number,
  longitude: number,
  data: BigDataCloudReverseGeocodeResponse | null,
): WeatherLocation {
  const lat = roundCoordinate(clampLatitude(latitude));
  const lng = roundCoordinate(normalizeLongitude(longitude));
  const id = `pin-${lat.toFixed(4)}-${lng.toFixed(4)}`;

  const place =
    data?.city?.trim() || data?.locality?.trim() || data?.principalSubdivision?.trim() || '';
  const country = data?.countryName?.trim() || '';

  if (place && country && place !== country) {
    return { id, city: place, country, latitude: lat, longitude: lng, timeZone: 'UTC' };
  }
  if (place) {
    return { id, city: place, country: '', latitude: lat, longitude: lng, timeZone: 'UTC' };
  }
  if (country) {
    return { id, city: country, country: '', latitude: lat, longitude: lng, timeZone: 'UTC' };
  }

  return {
    id,
    city: formatCoordinates(lat, lng),
    country: '',
    latitude: lat,
    longitude: lng,
    timeZone: 'UTC',
  };
}
