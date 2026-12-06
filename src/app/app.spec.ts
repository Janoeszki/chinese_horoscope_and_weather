import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { WORLD_WEATHER_LOCATIONS } from './models/weather';
import { LocationSearchService } from './services/location-search-service';
import { WeatherService } from './services/weather-service';

function createMockWeatherService() {
  return {
    locations: WORLD_WEATHER_LOCATIONS,
    selectedLocation: signal(WORLD_WEATHER_LOCATIONS[0]).asReadonly(),
    condition: signal(null).asReadonly(),
    isLoading: signal(false).asReadonly(),
    isResolvingPlace: signal(false).asReadonly(),
    error: signal<string | null>(null).asReadonly(),
    selectLocation: vi.fn(),
    selectNextLocation: vi.fn(),
    selectCustomLocation: vi.fn(),
    pingCoordinates: vi.fn(),
    refresh: vi.fn(),
  };
}

function createMockLocationSearchService() {
  return {
    query: signal('').asReadonly(),
    results: signal([]).asReadonly(),
    isSearching: signal(false).asReadonly(),
    error: signal<string | null>(null).asReadonly(),
    hasSearched: signal(false).asReadonly(),
    setQuery: vi.fn(),
    searchNow: vi.fn(),
    clear: vi.fn(),
  };
}

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes),
        { provide: WeatherService, useValue: createMockWeatherService() },
        { provide: LocationSearchService, useValue: createMockLocationSearchService() },
      ],
    }).compileComponents();
  });

  function getNavLinks(compiled: HTMLElement) {
    const links = Array.from(compiled.querySelectorAll<HTMLAnchorElement>('nav.hero-nav a'));
    return {
      weatherLink: links.find((link) => link.textContent?.trim() === 'Weather'),
      horoscopeLink: links.find((link) => link.textContent?.trim() === 'Horoscope'),
    };
  }

  it('should create the app and render logo and branding', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(fixture.componentInstance).toBeTruthy();
    expect(compiled.querySelector('h1')?.textContent).toContain('Storms & Dragons');
    expect(compiled.querySelector('.hero-subtitle')?.textContent).toContain('Forecast & Fortune');

    const heroLogo = compiled.querySelector<HTMLImageElement>('img.hero-logo');
    expect(heroLogo).toBeTruthy();
    expect(heroLogo?.getAttribute('src')).toContain('images/storms-and-dragons-logo.png');
    expect(heroLogo?.getAttribute('alt')).toBe('Storms & Dragons logo');

    const footerLogo = compiled.querySelector<HTMLImageElement>('img.footer-logo');
    expect(footerLogo).toBeTruthy();
    expect(footerLogo?.getAttribute('src')).toContain('images/storms-and-dragons-mark.png');
    expect(compiled.querySelector('.footer-note')?.textContent).toContain('Storms & Dragons');
    expect(compiled.querySelector('.footer-note')?.textContent).toContain('Forecast & Fortune');
  });

  it('redirects root path to /weather, mounts Weather only, and sets active link and title', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    const title = TestBed.inject(Title);

    await router.navigateByUrl('/');
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const { weatherLink, horoscopeLink } = getNavLinks(compiled);

    expect(router.url).toBe('/weather');
    expect(compiled.querySelector('main app-weather')).toBeTruthy();
    expect(compiled.querySelector('main app-horoscope')).toBeNull();
    expect(weatherLink?.classList.contains('is-active')).toBe(true);
    expect(weatherLink?.getAttribute('aria-current')).toBe('page');
    expect(horoscopeLink?.classList.contains('is-active')).toBe(false);
    expect(horoscopeLink?.getAttribute('aria-current')).toBeNull();
    expect(title.getTitle()).toBe('Weather | Storms & Dragons');
  });

  it('mounts Horoscope only on /horoscope and sets active link and title', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    const title = TestBed.inject(Title);

    await router.navigateByUrl('/horoscope');
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const { weatherLink, horoscopeLink } = getNavLinks(compiled);

    expect(router.url).toBe('/horoscope');
    expect(compiled.querySelector('main app-horoscope')).toBeTruthy();
    expect(compiled.querySelector('main app-weather')).toBeNull();
    expect(horoscopeLink?.classList.contains('is-active')).toBe(true);
    expect(horoscopeLink?.getAttribute('aria-current')).toBe('page');
    expect(weatherLink?.classList.contains('is-active')).toBe(false);
    expect(weatherLink?.getAttribute('aria-current')).toBeNull();
    expect(title.getTitle()).toBe('Horoscope | Storms & Dragons');
  });

  it('switches between Horoscope and Weather when clicking the hero nav links', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/');
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const { weatherLink, horoscopeLink } = getNavLinks(compiled);

    horoscopeLink?.click();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(router.url).toBe('/horoscope');
      expect(compiled.querySelector('main app-horoscope')).toBeTruthy();
      expect(compiled.querySelector('main app-weather')).toBeNull();
    });

    weatherLink?.click();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(router.url).toBe('/weather');
      expect(compiled.querySelector('main app-weather')).toBeTruthy();
      expect(compiled.querySelector('main app-horoscope')).toBeNull();
    });
  });

  it('redirects unknown paths to /weather and mounts Weather', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/unknown-page');
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(router.url).toBe('/weather');
    expect(compiled.querySelector('main app-weather')).toBeTruthy();
    expect(compiled.querySelector('main app-horoscope')).toBeNull();
  });
});
