import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import * as L from 'leaflet';
import {
  MapCoordinates,
  WeatherLocation,
  WORLD_WEATHER_LOCATIONS,
} from '../../models/weather';
import { WorldMap } from './world-map';

@Component({
  imports: [WorldMap],
  template: `
    <app-world-map
      [selectedLocation]="selectedLocation()"
      [presetLocations]="presets"
      (pingCoordinates)="pinged.set($event)"
      (selectPreset)="presetSelected.set($event)"
    />
  `,
})
class TestHost {
  readonly presets = WORLD_WEATHER_LOCATIONS;
  readonly selectedLocation = signal<WeatherLocation>(WORLD_WEATHER_LOCATIONS[0]);
  readonly pinged = signal<MapCoordinates | null>(null);
  readonly presetSelected = signal<string | null>(null);
}

describe('WorldMap', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHost],
    }).compileComponents();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  function createFixture(): ComponentFixture<TestHost> {
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    return fixture;
  }

  it('renders the interactive map region, accessible controls, and hint', () => {
    const fixture = createFixture();
    const el = fixture.nativeElement as HTMLElement;

    expect(
      el.querySelector('[role="region"][aria-label="Interactive world weather map"]'),
    ).toBeTruthy();
    expect(el.querySelector('.map-canvas')).toBeTruthy();
    expect(el.querySelector('button[aria-label="Zoom in map"]')).toBeTruthy();
    expect(el.querySelector('button[aria-label="Zoom out map"]')).toBeTruthy();
    expect(el.querySelector('button[aria-label="Reset world map view"]')).toBeTruthy();
    expect(el.querySelector('.map-hint')?.textContent).toContain(
      'Scroll to zoom, drag to pan, and click anywhere to ping a city or country.',
    );
  });

  it('emits normalized pingCoordinates, shows hover coordinates, and handles zoom and reset controls', () => {
    const setViewSpy = vi.spyOn(L.Map.prototype, 'setView');
    const zoomInSpy = vi.spyOn(L.Map.prototype, 'zoomIn');
    const zoomOutSpy = vi.spyOn(L.Map.prototype, 'zoomOut');
    const removeSpy = vi.spyOn(L.Map.prototype, 'remove');

    const fixture = createFixture();
    const el = fixture.nativeElement as HTMLElement;
    const mapInstance = setViewSpy.mock.instances[0] as L.Map | undefined;
    expect(mapInstance).toBeDefined();

    mapInstance!.fire('mousemove', { latlng: L.latLng(48.8566, 2.3522) });
    fixture.detectChanges();
    expect(el.querySelector('.map-coords')?.textContent).toContain('48.86° N, 2.35° E');

    mapInstance!.fire('mouseout');
    fixture.detectChanges();
    expect(el.querySelector('.map-coords')).toBeNull();

    mapInstance!.fire('click', { latlng: L.latLng(48.8566, 362.3522) });
    fixture.detectChanges();
    expect(fixture.componentInstance.pinged()).toEqual({
      latitude: 48.8566,
      longitude: 2.3522,
    });

    setViewSpy.mockClear();
    el.querySelector<HTMLButtonElement>('button[aria-label="Zoom in map"]')?.click();
    el.querySelector<HTMLButtonElement>('button[aria-label="Zoom out map"]')?.click();
    el.querySelector<HTMLButtonElement>('button[aria-label="Reset world map view"]')?.click();

    expect(zoomInSpy).toHaveBeenCalledTimes(1);
    expect(zoomOutSpy).toHaveBeenCalledTimes(1);
    expect(setViewSpy).toHaveBeenCalledWith([20, 0], 2, expect.any(Object));

    fixture.destroy();
    expect(removeSpy).toHaveBeenCalledTimes(1);
  });
});
