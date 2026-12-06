import { Component, computed, input } from '@angular/core';
import { ChineseElement, getElementSymbolKey } from '../../models/horoscope';

@Component({
  selector: 'app-element-symbol',
  styleUrl: './element-symbol.css',
  templateUrl: './element-symbol.html',
})
export class ElementSymbol {
  readonly element = input.required<ChineseElement>();
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly decorative = input(true);

  protected readonly symbolKey = computed(() => getElementSymbolKey(this.element()));
  protected readonly wrapperClass = computed(
    () => `element-symbol element-symbol-${this.size()} symbol-${this.symbolKey()}`,
  );
  protected readonly accessibleLabel = computed(() => `${this.element()} element`);
}
