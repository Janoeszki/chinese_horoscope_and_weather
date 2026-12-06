import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ChineseElement,
  getElementSymbolKey,
  HoroscopeElementSymbolKey,
} from '../../models/horoscope';
import { ElementSymbol } from './element-symbol';

@Component({
  imports: [ElementSymbol],
  template: `<app-element-symbol [element]="element()" [size]="size()" [decorative]="decorative()" />`,
})
class TestHost {
  readonly element = signal<ChineseElement>('Wood');
  readonly size = signal<'sm' | 'md' | 'lg'>('md');
  readonly decorative = signal(true);
}

describe('ElementSymbol', () => {
  const expectedMappings: ReadonlyArray<readonly [ChineseElement, HoroscopeElementSymbolKey]> = [
    ['Wood', 'wood'],
    ['Fire', 'fire'],
    ['Earth', 'earth'],
    ['Metal', 'metal'],
    ['Water', 'water'],
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHost],
    }).compileComponents();
  });

  it('maps every ChineseElement to its expected symbol key', () => {
    for (const [element, expectedKey] of expectedMappings) {
      expect(getElementSymbolKey(element)).toBe(expectedKey);
    }
  });

  it('renders distinct SVG symbols, data-symbol attributes, and tone classes for all elements', () => {
    const fixture = TestBed.createComponent(TestHost);
    const host = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;
    const renderedMarkup = new Set<string>();

    for (const [element, expectedKey] of expectedMappings) {
      host.element.set(element);
      fixture.detectChanges();

      const wrapper = el.querySelector('.element-symbol');
      const svg = wrapper?.querySelector('svg');

      expect(wrapper?.getAttribute('data-symbol')).toBe(expectedKey);
      expect(wrapper?.classList.contains(`symbol-${expectedKey}`)).toBe(true);
      expect(svg).toBeTruthy();
      expect(svg?.children.length).toBeGreaterThan(0);
      renderedMarkup.add(svg?.innerHTML ?? '');
    }

    expect(renderedMarkup.size).toBe(5);
  });

  it('applies size variant classes', () => {
    const fixture = TestBed.createComponent(TestHost);
    const host = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;

    for (const size of ['sm', 'md', 'lg'] as const) {
      host.size.set(size);
      fixture.detectChanges();

      const wrapper = el.querySelector('.element-symbol');
      expect(wrapper?.classList.contains(`element-symbol-${size}`)).toBe(true);
    }
  });

  it('is decorative by default with aria-hidden="true" and no img role or label', () => {
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();

    const wrapper = (fixture.nativeElement as HTMLElement).querySelector('.element-symbol');
    const svg = wrapper?.querySelector('svg');

    expect(wrapper?.getAttribute('aria-hidden')).toBe('true');
    expect(wrapper?.getAttribute('role')).toBeNull();
    expect(wrapper?.getAttribute('aria-label')).toBeNull();
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.getAttribute('focusable')).toBe('false');
  });

  it('exposes role="img" and aria-label when decorative is false', () => {
    const fixture = TestBed.createComponent(TestHost);
    fixture.componentInstance.element.set('Fire');
    fixture.componentInstance.decorative.set(false);
    fixture.detectChanges();

    const wrapper = (fixture.nativeElement as HTMLElement).querySelector('.element-symbol');

    expect(wrapper?.getAttribute('aria-hidden')).toBeNull();
    expect(wrapper?.getAttribute('role')).toBe('img');
    expect(wrapper?.getAttribute('aria-label')).toBe('Fire element');
  });
});
