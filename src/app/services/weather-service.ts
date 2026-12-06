import { HttpClient, httpResource } from '@angular/common/http';
import { computed, DestroyRef, inject, Service, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import {
  BigDataCloudReverseGeocodeResponse,
  clampLatitude,
  MapCoordinates,
  mapReverseGeocodeToLocation,
  mapWmoCodeToMainCondition,
  normalizeLongitude,
  OpenMeteoCurrentResponse,
  roundCoordinate,
  WeatherCondition,
  WeatherLocation,
  WORLD_WEATHER_LOCATIONS,
} from '../models/weather';

const OPEN_METEO_URL = 'https://api.open-meteo.com/v1/forecast';
const REVERSE_GEOCODE_URL = 'https://api.bigdatacloud.net/data/reverse-geocode-client';

@Service()
export class WeatherService {
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);

  readonly locations: readonly WeatherLocation[] = WORLD_WEATHER_LOCATIONS;

  private readonly selectedLocationState = signal<WeatherLocation>(WORLD_WEATHER_LOCATIONS[0]);
  readonly selectedLocation = this.selectedLocationState.asReadonly();

  private readonly isResolvingPlaceState = signal(false);
  readonly isResolvingPlace = this.isResolvingPlaceState.asReadonly();

  private reverseGeocodeSub: Subscription | null = null;

  // Keep weather requests keyed strictly to coordinates so resolving the place label does not re-fetch
  private readonly activeCoordinates = computed<MapCoordinates>(
    () => {
      const loc = this.selectedLocationState();
      return { latitude: loc.latitude, longitude: loc.longitude };
    },
    { equal: (a, b) => a.latitude === b.latitude && a.longitude === b.longitude },
  );

  private readonly weatherResource = httpResource<OpenMeteoCurrentResponse>(() => {
    const coords = this.activeCoordinates();
    return {
      url: OPEN_METEO_URL,
      params: {
        latitude: String(coords.latitude),
        longitude: String(coords.longitude),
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

  constructor() {
    this.destroyRef.onDestroy(() => this.cancelReverseGeocode());
  }

  selectLocation(locationId: string): void {
    const match = this.locations.find((location) => location.id === locationId);
    if (match) {
      this.cancelReverseGeocode();
      this.selectedLocationState.set(match);
    }
  }

  selectNextLocation(): void {
    this.cancelReverseGeocode();
    const currentId = this.selectedLocationState().id;
    const currentIndex = this.locations.findIndex((location) => location.id === currentId);
    const nextIndex = (currentIndex + 1) % this.locations.length;
    this.selectedLocationState.set(this.locations[nextIndex]);
  }

  selectCustomLocation(location: WeatherLocation): void {
    this.cancelReverseGeocode();
    this.selectedLocationState.set(location);
  }

  pingCoordinates(latitude: number, longitude: number): void {
    const lat = roundCoordinate(clampLatitude(latitude));
    const lng = roundCoordinate(normalizeLongitude(longitude));

    this.cancelReverseGeocode();

    const placeholder = mapReverseGeocodeToLocation(lat, lng, null);
    this.selectedLocationState.set(placeholder);
    this.isResolvingPlaceState.set(true);

    this.reverseGeocodeSub = this.http
      .get<BigDataCloudReverseGeocodeResponse>(REVERSE_GEOCODE_URL, {
        params: {
          latitude: String(lat),
          longitude: String(lng),
          localityLanguage: 'en',
        },
      })
      .subscribe({
        next: (response) => {
          if (this.selectedLocationState().id === placeholder.id) {
            this.selectedLocationState.set(mapReverseGeocodeToLocation(lat, lng, response));
          }
          this.isResolvingPlaceState.set(false);
          this.reverseGeocodeSub = null;
        },
        error: () => {
          this.isResolvingPlaceState.set(false);
          this.reverseGeocodeSub = null;
        },
      });
  }

  refresh(): void {
    this.weatherResource.reload();
  }

  private cancelReverseGeocode(): void {
    if (this.reverseGeocodeSub) {
      this.reverseGeocodeSub.unsubscribe();
      this.reverseGeocodeSub = null;
    }
    this.isResolvingPlaceState.set(false);
  }
}
