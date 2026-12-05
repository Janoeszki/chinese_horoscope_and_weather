import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Horoscope } from './horoscope/horoscope';
import { Weather } from './weather/weather';

@Component({
  imports: [RouterOutlet, Weather, Horoscope],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('Chinese Horoscope & Weather');
}
