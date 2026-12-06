import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ChineseAnimal,
  ChineseElement,
  getAnimalSymbolKey,
  HoroscopeAnimalSymbolKey,
} from '../../models/horoscope';
import { AnimalSymbol } from './animal-symbol';

@Component({
  imports: [AnimalSymbol],
  template: `
    <app-animal-symbol
      [animal]="animal()"
      [element]="element()"
      [size]="size()"
      [decorative]="decorative()"
    />
  `,
})
class TestHost {
  readonly animal = signal<ChineseAnimal>('Rat');
  readonly element = signal<ChineseElement | null>(null);
  readonly size = signal<'xs' | 'md' | 'lg'>('lg');
  readonly decorative = signal(true);
}

describe('AnimalSymbol', () => {
  const expectedMappings: ReadonlyArray<readonly [ChineseAnimal, HoroscopeAnimalSymbolKey]> = [
    ['Rat', 'rat'],
    ['Ox', 'ox'],
    ['Tiger', 'tiger'],
    ['Rabbit', 'rabbit'],
    ['Dragon', 'dragon'],
    ['Snake', 'snake'],
    ['Horse', 'horse'],
    ['Goat', 'goat'],
    ['Monkey', 'monkey'],
    ['Rooster', 'rooster'],
    ['Dog', 'dog'],
    ['Pig', 'pig'],
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHost],
    }).compileComponents();
  });

  it('maps every ChineseAnimal to its expected symbol key', () => {
    for (const [animal, expectedKey] of expectedMappings) {
      expect(getAnimalSymbolKey(animal)).toBe(expectedKey);
    }
  });

  it('renders distinct SVG symbols and data-symbol attributes for all 12 animals', () => {
    const fixture = TestBed.createComponent(TestHost);
    const host = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;
    const renderedMarkup = new Set<string>();

    for (const [animal, expectedKey] of expectedMappings) {
      host.animal.set(animal);
      fixture.detectChanges();

      const wrapper = el.querySelector('.animal-symbol');
      const svg = wrapper?.querySelector('svg');

      expect(wrapper?.getAttribute('data-symbol')).toBe(expectedKey);
      expect(svg).toBeTruthy();
      expect(svg?.children.length).toBeGreaterThan(0);
      renderedMarkup.add(svg?.innerHTML ?? '');
    }

    expect(renderedMarkup.size).toBe(12);
  });

  it('applies tone-default when element is null and element tone classes when set', () => {
    const fixture = TestBed.createComponent(TestHost);
    const host = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;

    fixture.detectChanges();
    const wrapper = el.querySelector('.animal-symbol');
    expect(wrapper?.classList.contains('tone-default')).toBe(true);
    expect(wrapper?.getAttribute('data-element')).toBeNull();

    const elementCases: ReadonlyArray<readonly [ChineseElement, string]> = [
      ['Wood', 'wood'],
      ['Fire', 'fire'],
      ['Earth', 'earth'],
      ['Metal', 'metal'],
      ['Water', 'water'],
    ];

    for (const [element, key] of elementCases) {
      host.element.set(element);
      fixture.detectChanges();

      expect(wrapper?.classList.contains(`tone-${key}`)).toBe(true);
      expect(wrapper?.getAttribute('data-element')).toBe(key);
    }
  });

  it('applies size variant classes', () => {
    const fixture = TestBed.createComponent(TestHost);
    const host = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;

    for (const size of ['xs', 'md', 'lg'] as const) {
      host.size.set(size);
      fixture.detectChanges();

      const wrapper = el.querySelector('.animal-symbol');
      expect(wrapper?.classList.contains(`animal-symbol-${size}`)).toBe(true);
    }
  });

  it('is decorative by default and exposes role="img" with aria-label when decorative is false', () => {
    const fixture = TestBed.createComponent(TestHost);
    const host = fixture.componentInstance;
    fixture.detectChanges();

    const wrapper = (fixture.nativeElement as HTMLElement).querySelector('.animal-symbol');
    const svg = wrapper?.querySelector('svg');

    expect(wrapper?.getAttribute('aria-hidden')).toBe('true');
    expect(wrapper?.getAttribute('role')).toBeNull();
    expect(wrapper?.getAttribute('aria-label')).toBeNull();
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.getAttribute('focusable')).toBe('false');

    host.animal.set('Dragon');
    host.decorative.set(false);
    fixture.detectChanges();

    expect(wrapper?.getAttribute('aria-hidden')).toBeNull();
    expect(wrapper?.getAttribute('role')).toBe('img');
    expect(wrapper?.getAttribute('aria-label')).toBe('Dragon');

    host.element.set('Wood');
    fixture.detectChanges();
    expect(wrapper?.getAttribute('aria-label')).toBe('Wood Dragon');
  });
});
