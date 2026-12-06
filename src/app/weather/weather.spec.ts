import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  OpenMeteoGeocodingResult,
  WeatherCondition,
  WeatherLocation,
  WORLD_WEATHER_LOCATIONS,
} from '../models/weather';
import { LocationSearchService } from '../services/location-search-service';
import { WeatherService } from '../services/weather-service';
import { Weather } from './weather';

function createMockWeatherService() {
  const selectedLocationState = signal<WeatherLocation>(WORLD_WEATHER_LOCATIONS[0]);
  const conditionState = signal<WeatherCondition | null>(null);
  const isLoadingState = signal<boolean>(false);
  const isResolvingPlaceState = signal<boolean>(false);
  const errorState = signal<string | null>(null);

  return {
    locations: WORLD_WEATHER_LOCATIONS,
    selectedLocation: selectedLocationState.asReadonly(),
    condition: conditionState.asReadonly(),
    isLoading: isLoadingState.asReadonly(),
    isResolvingPlace: isResolvingPlaceState.asReadonly(),
    error: errorState.asReadonly(),
    selectLocation: vi.fn((locationId: string) => {
      const match = WORLD_WEATHER_LOCATIONS.find((loc) => loc.id === locationId);
      if (match) {
        selectedLocationState.set(match);
      }
    }),
    selectNextLocation: vi.fn(),
    selectCustomLocation: vi.fn((location: WeatherLocation) => {
      selectedLocationState.set(location);
    }),
    pingCoordinates: vi.fn(),
    refresh: vi.fn(),
    selectedLocationState,
    conditionState,
    isLoadingState,
    isResolvingPlaceState,
    errorState,
  };
}

function createMockLocationSearchService() {
  const queryState = signal('');
  const resultsState = signal<readonly OpenMeteoGeocodingResult[]>([]);
  const isSearchingState = signal(false);
  const errorState = signal<string | null>(null);
  const hasSearchedState = signal(false);

  return {
    query: queryState.asReadonly(),
    results: resultsState.asReadonly(),
    isSearching: isSearchingState.asReadonly(),
    error: errorState.asReadonly(),
    hasSearched: hasSearchedState.asReadonly(),
    setQuery: vi.fn((value: string) => queryState.set(value)),
    searchNow: vi.fn(),
    clear: vi.fn(() => {
      queryState.set('');
      resultsState.set([]);
    }),
    queryState,
    resultsState,
    isSearchingState,
    errorState,
    hasSearchedState,
  };
}

describe('Weather', () => {
  let mockService: ReturnType<typeof createMockWeatherService>;
  let mockSearchService: ReturnType<typeof createMockLocationSearchService>;

  beforeEach(async () => {
    mockService = createMockWeatherService();
    mockSearchService = createMockLocationSearchService();

    await TestBed.configureTestingModule({
      imports: [Weather],
      providers: [
        { provide: WeatherService, useValue: mockService },
        { provide: LocationSearchService, useValue: mockSearchService },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  function createWeatherFixture(): ComponentFixture<Weather> {
    const fixture = TestBed.createComponent(Weather);
    fixture.detectChanges();
    return fixture;
  }

  it('displays live date and time for the selected timezone and ticks every second', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-05T12:00:00Z'));

    const fixture = createWeatherFixture();
    const el = fixture.nativeElement as HTMLElement;
    const timeEl = el.querySelector('time.clock-time');
    const dateEl = el.querySelector('.clock-date');

    expect(timeEl?.textContent?.trim()).toBe('13:00:00');
    expect(timeEl?.getAttribute('datetime')).toBe('2026-12-05T12:00:00.000Z');
    expect(dateEl?.textContent?.trim()).toBe('Saturday, 5 December 2026');

    vi.advanceTimersByTime(1000);
    fixture.detectChanges();

    expect(timeEl?.textContent?.trim()).toBe('13:00:01');
  });

  it('renders loading state with aria-busy and disables Refresh button', () => {
    mockService.isLoadingState.set(true);
    mockService.conditionState.set(null);

    const fixture = createWeatherFixture();
    const el = fixture.nativeElement as HTMLElement;
    const conditionBlock = el.querySelector('.condition-block');
    const buttons = Array.from(el.querySelectorAll('button'));
    const refreshButton = buttons.find((btn) => btn.textContent?.trim() === 'Refresh');

    expect(conditionBlock?.getAttribute('aria-busy')).toBe('true');
    expect(conditionBlock?.textContent).toContain('Loading weather for Hasselt, Belgium...');
    expect(conditionBlock?.querySelector('app-weather-symbol')).toBeNull();
    expect(refreshButton?.disabled).toBe(true);
  });

  it('renders the main weather condition, symbol, and temperature when loaded', () => {
    mockService.conditionState.set({
      location: WORLD_WEATHER_LOCATIONS[0],
      main: 'Rain',
      weatherCode: 61,
      temperatureC: 8.4,
      observedAt: '2026-12-05T13:00',
      timeZone: 'Europe/Brussels',
    });

    const fixture = createWeatherFixture();
    const el = fixture.nativeElement as HTMLElement;
    const conditionBlock = el.querySelector('.condition-block');

    expect(conditionBlock?.getAttribute('aria-live')).toBe('polite');
    expect(conditionBlock?.querySelector('app-weather-symbol .weather-symbol')?.getAttribute('data-symbol')).toBe('rain');
    expect(el.querySelector('.condition-main')?.textContent?.trim()).toBe('Rain');
    expect(el.querySelector('.condition-temp')?.textContent?.trim()).toBe('8.4 °C');

    mockService.conditionState.set({
      location: WORLD_WEATHER_LOCATIONS[0],
      main: 'Overcast',
      weatherCode: 3,
      temperatureC: 7.1,
      observedAt: '2026-12-05T14:00',
      timeZone: 'Europe/Brussels',
    });
    fixture.detectChanges();

    expect(conditionBlock?.querySelector('app-weather-symbol .weather-symbol')?.getAttribute('data-symbol')).toBe('overcast');

    mockService.conditionState.set({
      location: WORLD_WEATHER_LOCATIONS[1],
      main: 'Clear',
      weatherCode: 0,
      temperatureC: 15.2,
      observedAt: '2026-12-05T15:00',
      timeZone: 'Asia/Tokyo',
    });
    fixture.detectChanges();

    expect(conditionBlock?.querySelector('app-weather-symbol .weather-symbol')?.getAttribute('data-symbol')).toBe('clear');
  });

  it('renders error alert and calls refresh when Retry is clicked', () => {
    mockService.errorState.set('Unable to load weather data. Please try again.');

    const fixture = createWeatherFixture();
    const el = fixture.nativeElement as HTMLElement;
    const conditionBlock = el.querySelector('.condition-block');
    const alertEl = el.querySelector('[role="alert"]');
    const retryButton = alertEl?.querySelector('button');

    expect(conditionBlock?.querySelector('app-weather-symbol')).toBeNull();
    expect(alertEl?.textContent).toContain('Unable to load weather data. Please try again.');

    retryButton?.click();
    expect(mockService.refresh).toHaveBeenCalledTimes(1);
  });

  it('switches worldwide locations and triggers Change location and Refresh actions', () => {
    const fixture = createWeatherFixture();
    const el = fixture.nativeElement as HTMLElement;
    const locationButtons = Array.from(
      el.querySelectorAll<HTMLButtonElement>('.location-btn'),
    );

    expect(locationButtons).toHaveLength(5);
    expect(locationButtons[0].getAttribute('aria-pressed')).toBe('true');
    expect(locationButtons[1].getAttribute('aria-pressed')).toBe('false');

    const tokyoButton = locationButtons.find((btn) => btn.textContent?.trim() === 'Tokyo');
    tokyoButton?.click();
    fixture.detectChanges();

    expect(mockService.selectLocation).toHaveBeenCalledWith('tokyo');
    expect(tokyoButton?.getAttribute('aria-pressed')).toBe('true');
    expect(el.querySelector('.location-line')?.textContent).toContain('Tokyo, Japan');

    const actionButtons = Array.from(el.querySelectorAll<HTMLButtonElement>('.weather-actions button'));
    const changeLocationBtn = actionButtons.find(
      (btn) => btn.textContent?.trim() === 'Change location',
    );
    const refreshBtn = actionButtons.find((btn) => btn.textContent?.trim() === 'Refresh');

    changeLocationBtn?.click();
    refreshBtn?.click();

    expect(mockService.selectNextLocation).toHaveBeenCalledTimes(1);
    expect(mockService.refresh).toHaveBeenCalledTimes(1);
  });

  it('connects location search selection, map pings, and resolving indicator', () => {
    mockSearchService.queryState.set('Paris');
    mockSearchService.resultsState.set([
      {
        id: 2988507,
        name: 'Paris',
        latitude: 48.8534,
        longitude: 2.3488,
        country: 'France',
        timezone: 'Europe/Paris',
      },
    ]);

    const fixture = createWeatherFixture();
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector<HTMLInputElement>('#weather-location-search');
    input?.dispatchEvent(new Event('focus'));
    fixture.detectChanges();

    const option = el.querySelector<HTMLElement>('.search-option');
    option?.click();
    fixture.detectChanges();

    expect(mockService.selectCustomLocation).toHaveBeenCalledWith({
      id: 'search-2988507',
      city: 'Paris',
      country: 'France',
      latitude: 48.8534,
      longitude: 2.3488,
      timeZone: 'Europe/Paris',
    });
    expect(el.querySelector('.location-line')?.textContent).toContain('Paris, France');

    mockService.selectedLocationState.set({
      id: 'custom-japan',
      city: 'Japan',
      country: 'Japan',
      latitude: 36.2,
      longitude: 138.25,
      timeZone: 'Asia/Tokyo',
    });
    mockService.isResolvingPlaceState.set(true);
    fixture.detectChanges();

    expect(el.querySelector('.location-line')?.textContent).toContain('Japan (Asia/Tokyo)');
    expect(el.querySelector('.location-line')?.textContent).not.toContain('Japan, Japan');
    expect(el.querySelector('.resolving-note')?.textContent?.trim()).toBe('Finding place...');

    const mapCanvas = el.querySelector<HTMLElement>('.map-canvas');
    expect(mapCanvas).toBeTruthy();
  });

  it('clears the clock interval when the component is destroyed', () => {
    vi.useFakeTimers();
    const setIntervalSpy = vi.spyOn(globalThis, 'setInterval');
    const clearIntervalSpy = vi.spyOn(globalThis, 'clearInterval');

    const fixture = createWeatherFixture();
    expect(setIntervalSpy).toHaveBeenCalledTimes(1);
    const timerId = setIntervalSpy.mock.results[0]?.value;

    fixture.destroy();
    expect(clearIntervalSpy).toHaveBeenCalledWith(timerId);
  });
});
