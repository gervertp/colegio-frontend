import { Component, input } from '@angular/core';

/** Encabezado único de las pantallas: título, subtítulo y, a la derecha, los botones que se proyecten. */
@Component({
  selector: 'app-encabezado',
  templateUrl: './encabezado.html',
})
export class Encabezado {
  readonly titulo = input.required<string | undefined>();
  readonly subtitulo = input('');
}
