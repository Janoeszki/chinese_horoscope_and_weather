import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { OpenMeteoCurrentResponse, WORLD_WEATHER_LOCATIONS } from '../models/weather';
import { WeatherService } from './weather-service';

function createOpenMeteoPayload(
  weatherCode: number,
  temperatureC: number,
  timezone: string,
): OpenMeteoCurrentResponse {
  return {
    latitude: 50.93,
    longitude: 5.34,
    timezone,
    current_units: {
      time: 'iso8601',
      temperature_2m: '°C',
      weather_code: 'wmo code',
    },
    current: {
      time: '2026-12-05T17:00',
      temperature_2m: temperatureC,
      weather_code: weatherCode,
    },
  };
}

describe('WeatherService', () => {
  let service: WeatherService;
  let httpTesting: HttpTestingController;
  let appRef: ApplicationRef;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(WeatherService);
    httpTesting = TestBed.inject(HttpTestingController);
    appRef = TestBed.inject(ApplicationRef);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('loads weather for the default Hasselt location and maps WMO condition', async () => {
    TestBed.tick();

    const hasselt = WORLD_WEATHER_LOCATIONS[0];
    const req = httpTesting.expectOne(
      (request) =>
        request.url === 'https://api.open-meteo.com/v1/forecast' &&
        request.params.get('latitude') === String(hasselt.latitude) &&
        request.params.get('longitude') === String(hasselt.longitude),
    );
    expect(req.request.method).toBe('GET');

    req.flush(createOpenMeteoPayload(61, 8.4, 'Europe/Brussels'));
    await appRef.whenStable();

    expect(service.selectedLocation().id).toBe('hasselt');
    expect(service.isLoading()).toBe(false);
    expect(service.error()).toBeNull();
    expect(service.condition()).toEqual({
      location: hasselt,
      main: 'Rain',
      weatherCode: 61,
      temperatureC: 8.4,
      observedAt: '2026-12-05T17:00',
      timeZone: 'Europe/Brussels',
    });
  });

  it('switches to a chosen location and fetches its weather', async () => {
    TestBed.tick();
    const initialReq = httpTesting.expectOne((r) =>
      r.url.startsWith('https://api.open-meteo.com/v1/forecast'),
    );
    initialReq.flush(createOpenMeteoPayload(0, 12, 'Europe/Brussels'));
    await appRef.whenStable();

    service.selectLocation('tokyo');
    TestBed.tick();

    const tokyo = WORLD_WEATHER_LOCATIONS.find((loc) => loc.id === 'tokyo')!;
    const tokyoReq = httpTesting.expectOne(
      (request) =>
        request.url === 'https://api.open-meteo.com/v1/forecast' &&
        request.params.get('latitude') === String(tokyo.latitude) &&
        request.params.get('longitude') === String(tokyo.longitude),
    );
    tokyoReq.flush(createOpenMeteoPayload(2, 16.5, 'Asia/Tokyo'));
    await appRef.whenStable();

    expect(service.selectedLocation().id).toBe('tokyo');
    expect(service.condition()?.main).toBe('Partly cloudy');
    expect(service.condition()?.location.city).toBe('Tokyo');
    expect(service.condition()?.timeZone).toBe('Asia/Tokyo');
  });

  it('cycles through worldwide locations and wraps back to the first', async () => {
    for (let i = 0; i < WORLD_WEATHER_LOCATIONS.length; i++) {
      expect(service.selectedLocation().id).toBe(WORLD_WEATHER_LOCATIONS[i].id);
      service.selectNextLocation();
    }

    expect(service.selectedLocation().id).toBe(WORLD_WEATHER_LOCATIONS[0].id);

    TestBed.tick();
    const req = httpTesting.expectOne((r) =>
      r.url.startsWith('https://api.open-meteo.com/v1/forecast'),
    );
    req.flush(createOpenMeteoPayload(0, 10, 'Europe/Brussels'));
    await appRef.whenStable();
  });

  it('exposes an error message and keeps condition null when the HTTP request fails', async () => {
    TestBed.tick();
    const req = httpTesting.expectOne((r) =>
      r.url.startsWith('https://api.open-meteo.com/v1/forecast'),
    );
    req.flush('Server error', { status: 500, statusText: 'Server Error' });
    await appRef.whenStable();

    expect(service.isLoading()).toBe(false);
    expect(service.error()).toBe('Unable to load weather data. Please try again.');
    expect(service.condition()).toBeNull();
  });

  it('reloads weather for the current location on refresh()', async () => {
    TestBed.tick();
    const firstReq = httpTesting.expectOne((r) =>
      r.url.startsWith('https://api.open-meteo.com/v1/forecast'),
    );
    firstReq.flush(createOpenMeteoPayload(3, 7, 'Europe/Brussels'));
    await appRef.whenStable();

    expect(service.condition()?.main).toBe('Overcast');

    service.refresh();
    TestBed.tick();

    const reloadReq = httpTesting.expectOne((r) =>
      r.url.startsWith('https://api.open-meteo.com/v1/forecast'),
    );
    reloadReq.flush(createOpenMeteoPayload(95, 6.2, 'Europe/Brussels'));
    await appRef.whenStable();

    expect(service.condition()?.main).toBe('Thunderstorm');
    expect(service.condition()?.temperatureC).toBe(6.2);
  });
});
