import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { WeatherService } from '../services/weather-service';
import { WeatherSymbol } from './weather-symbol/weather-symbol';

@Component({
  imports: [WeatherSymbol],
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
  protected readonly error = this.weatherService.error;

  private readonly now = signal(new Date());

  protected readonly activeTimeZone = computed(
    () => this.condition()?.timeZone ?? this.selectedLocation().timeZone,
  );

  // DatePipe only accepts fixed UTC offsets, so Intl.DateTimeFormat handles IANA timezones
  protected readonly formattedDate = computed(() =>
    new Intl.DateTimeFormat('en-GB', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: this.activeTimeZone(),
    }).format(this.now()),
  );

  protected readonly formattedTime = computed(() =>
    new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
      timeZone: this.activeTimeZone(),
    }).format(this.now()),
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

  protected refresh(): void {
    this.weatherService.refresh();
  }
}
