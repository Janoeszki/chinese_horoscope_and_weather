import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import {
  formatCoordinates,
  formatLocationName,
  MapCoordinates,
  WeatherLocation,
} from '../models/weather';
import { WeatherService } from '../services/weather-service';
import { LocationSearch } from './location-search/location-search';
import { WeatherSymbol } from './weather-symbol/weather-symbol';
import { WorldMap } from './world-map/world-map';

@Component({
  imports: [WeatherSymbol, LocationSearch, WorldMap],
  selector: 'app-weather',
  styleUrl: './weather.css',
  templateUrl: './weather.html',
})
export class Weather {
  private readonly weatherService = inject(WeatherService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly locations = this.weatherService.locations;
  protected readonly selectedLocation = this.weatherService.selectedLocation;
  protected readonly condition = this.weatherService.condition;
  protected readonly isLoading = this.weatherService.isLoading;
  protected readonly isResolvingPlace = this.weatherService.isResolvingPlace;
  protected readonly error = this.weatherService.error;

  private readonly now = signal(new Date());

  protected readonly activeTimeZone = computed(
    () => this.condition()?.timeZone ?? this.selectedLocation().timeZone,
  );

  protected readonly locationHeading = computed(() => formatLocationName(this.selectedLocation()));

  protected readonly formattedCoordinates = computed(() => {
    const loc = this.selectedLocation();
    return formatCoordinates(loc.latitude, loc.longitude);
  });

  // DatePipe only accepts fixed UTC offsets, so Intl.DateTimeFormat handles IANA timezones
  protected readonly formattedDate = computed(() =>
    this.formatWithTimeZone(
      {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      },
      this.activeTimeZone(),
    ),
  );

  protected readonly formattedTime = computed(() =>
    this.formatWithTimeZone(
      {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23',
      },
      this.activeTimeZone(),
    ),
  );

  protected readonly isoDateTime = computed(() => this.now().toISOString());

  constructor() {
    const timerId = setInterval(() => {
      this.now.set(new Date());
    }, 1000);

    this.destroyRef.onDestroy(() => clearInterval(timerId));
  }

  protected selectLocation(locationId: string): void {
    this.weatherService.selectLocation(locationId);
  }

  protected selectNextLocation(): void {
    this.weatherService.selectNextLocation();
  }

  protected onLocationSearchSelected(location: WeatherLocation): void {
    this.weatherService.selectCustomLocation(location);
  }

  protected onMapPing(coords: MapCoordinates): void {
    this.weatherService.pingCoordinates(coords.latitude, coords.longitude);
  }

  protected refresh(): void {
    this.weatherService.refresh();
  }

  private formatWithTimeZone(options: Intl.DateTimeFormatOptions, timeZone: string): string {
    try {
      return new Intl.DateTimeFormat('en-GB', { ...options, timeZone }).format(this.now());
    } catch {
      return new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(this.now());
    }
  }
}
