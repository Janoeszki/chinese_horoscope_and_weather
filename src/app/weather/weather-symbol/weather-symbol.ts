import { Component, computed, input } from '@angular/core';
import { getWeatherSymbolKey, MainWeatherCondition } from '../../models/weather';

@Component({
  selector: 'app-weather-symbol',
  styleUrl: './weather-symbol.css',
  templateUrl: './weather-symbol.html',
})
export class WeatherSymbol {
  readonly condition = input.required<MainWeatherCondition>();
  readonly decorative = input(true);

  protected readonly symbolKey = computed(() => getWeatherSymbolKey(this.condition()));
  protected readonly toneClass = computed(() => `symbol-${this.symbolKey()}`);
}
