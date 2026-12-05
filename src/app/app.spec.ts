import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { WORLD_WEATHER_LOCATIONS } from './models/weather';
import { WeatherService } from './services/weather-service';
import { App } from './app';

function createMockWeatherService() {
  return {
    locations: WORLD_WEATHER_LOCATIONS,
    selectedLocation: signal(WORLD_WEATHER_LOCATIONS[0]).asReadonly(),
    condition: signal(null).asReadonly(),
    isLoading: signal(false).asReadonly(),
    error: signal<string | null>(null).asReadonly(),
    selectLocation: vi.fn(),
    selectNextLocation: vi.fn(),
    refresh: vi.fn(),
  };
}

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [{ provide: WeatherService, useValue: createMockWeatherService() }],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Chinese Horoscope & Weather');
  });

  it('should mount the weather component inside main', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('main app-weather')).toBeTruthy();
  });

  it('should mount the horoscope component inside main', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('main app-horoscope')).toBeTruthy();
  });
});
