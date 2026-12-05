import { httpResource } from '@angular/common/http';
import { computed, Service, signal } from '@angular/core';
import {
  mapWmoCodeToMainCondition,
  OpenMeteoCurrentResponse,
  WeatherCondition,
  WeatherLocation,
  WORLD_WEATHER_LOCATIONS,
} from '../models/weather';

const OPEN_METEO_URL = 'https://api.open-meteo.com/v1/forecast';

@Service()
export class WeatherService {
  readonly locations: readonly WeatherLocation[] = WORLD_WEATHER_LOCATIONS;

  private readonly selectedLocationState = signal<WeatherLocation>(WORLD_WEATHER_LOCATIONS[0]);
  readonly selectedLocation = this.selectedLocationState.asReadonly();

  private readonly weatherResource = httpResource<OpenMeteoCurrentResponse>(() => {
    const loc = this.selectedLocationState();
    return {
      url: OPEN_METEO_URL,
      params: {
        latitude: String(loc.latitude),
        longitude: String(loc.longitude),
        current: 'temperature_2m,weather_code',
        timezone: 'auto',
      },
    };
  });

  readonly condition = computed<WeatherCondition | null>(() => {
    // Reading value() on an errored resource throws, so guard with hasValue()
    if (!this.weatherResource.hasValue()) {
      return null;
    }

    const data = this.weatherResource.value();
    const location = this.selectedLocationState();

    return {
      location,
      main: mapWmoCodeToMainCondition(data.current.weather_code),
      weatherCode: data.current.weather_code,
      temperatureC: data.current.temperature_2m,
      observedAt: data.current.time,
      timeZone: data.timezone || location.timeZone,
    };
  });

  readonly isLoading = computed(() => this.weatherResource.isLoading());

  readonly error = computed<string | null>(() =>
    this.weatherResource.error() ? 'Unable to load weather data. Please try again.' : null,
  );

  selectLocation(locationId: string): void {
    const match = this.locations.find((location) => location.id === locationId);
    if (match) {
      this.selectedLocationState.set(match);
    }
  }

  selectNextLocation(): void {
    const currentId = this.selectedLocationState().id;
    const currentIndex = this.locations.findIndex((location) => location.id === currentId);
    const nextIndex = (currentIndex + 1) % this.locations.length;
    this.selectedLocationState.set(this.locations[nextIndex]);
  }

  refresh(): void {
    this.weatherResource.reload();
  }
}
