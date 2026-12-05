import { Component, input } from '@angular/core';

/** Tarjeta con título; las líneas y los botones se proyectan dentro. El propio elemento es la tarjeta. */
@Component({
  selector: 'app-tarjeta',
  host: { class: 'curso-card', '[class.inactiva]': 'inactiva()' },
  templateUrl: './tarjeta.html',
})
export class Tarjeta {
  readonly titulo = input.required<string>();
  readonly inactiva = input(false);
}
