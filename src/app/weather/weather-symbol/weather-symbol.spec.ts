import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  getWeatherSymbolKey,
  MainWeatherCondition,
  WeatherSymbolKey,
} from '../../models/weather';
import { WeatherSymbol } from './weather-symbol';

@Component({
  imports: [WeatherSymbol],
  template: `<app-weather-symbol [condition]="condition()" [decorative]="decorative()" />`,
})
class TestHost {
  readonly condition = signal<MainWeatherCondition>('Clear');
  readonly decorative = signal(true);
}

describe('WeatherSymbol', () => {
  const expectedMappings: ReadonlyArray<readonly [MainWeatherCondition, WeatherSymbolKey]> = [
    ['Clear', 'clear'],
    ['Partly cloudy', 'partly-cloudy'],
    ['Overcast', 'overcast'],
    ['Fog', 'fog'],
    ['Drizzle', 'drizzle'],
    ['Rain', 'rain'],
    ['Snow', 'snow'],
    ['Showers', 'showers'],
    ['Thunderstorm', 'thunderstorm'],
    ['Unknown', 'unknown'],
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHost],
    }).compileComponents();
  });

  it('maps every MainWeatherCondition to its expected symbol key', () => {
    for (const [condition, expectedKey] of expectedMappings) {
      expect(getWeatherSymbolKey(condition)).toBe(expectedKey);
    }
  });

  it('renders distinct SVG symbols, data-symbol attributes, and tone classes for all weather states', () => {
    const fixture = TestBed.createComponent(TestHost);
    const host = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;

    for (const [condition, expectedKey] of expectedMappings) {
      host.condition.set(condition);
      fixture.detectChanges();

      const wrapper = el.querySelector('.weather-symbol');
      const svg = wrapper?.querySelector('svg');

      expect(wrapper?.getAttribute('data-symbol')).toBe(expectedKey);
      expect(wrapper?.classList.contains(`symbol-${expectedKey}`)).toBe(true);
      expect(svg).toBeTruthy();
      expect(svg?.children.length).toBeGreaterThan(0);
    }
  });

  it('is decorative by default with aria-hidden="true" and no img role or label', () => {
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();

    const wrapper = (fixture.nativeElement as HTMLElement).querySelector('.weather-symbol');
    const svg = wrapper?.querySelector('svg');

    expect(wrapper?.getAttribute('aria-hidden')).toBe('true');
    expect(wrapper?.getAttribute('role')).toBeNull();
    expect(wrapper?.getAttribute('aria-label')).toBeNull();
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.getAttribute('focusable')).toBe('false');
  });

  it('exposes role="img" and aria-label when decorative is false', () => {
    const fixture = TestBed.createComponent(TestHost);
    fixture.componentInstance.condition.set('Thunderstorm');
    fixture.componentInstance.decorative.set(false);
    fixture.detectChanges();

    const wrapper = (fixture.nativeElement as HTMLElement).querySelector('.weather-symbol');

    expect(wrapper?.getAttribute('aria-hidden')).toBeNull();
    expect(wrapper?.getAttribute('role')).toBe('img');
    expect(wrapper?.getAttribute('aria-label')).toBe('Thunderstorm');
  });
});
