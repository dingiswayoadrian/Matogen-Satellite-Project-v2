import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { StarfieldBackgroundComponent } from './shared/components/starfield-background.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, StarfieldBackgroundComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('Matogen');
}
