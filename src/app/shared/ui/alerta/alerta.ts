import { Component, input } from '@angular/core';

/** Aviso de error único. No ocupa espacio si no hay mensaje. */
@Component({
  selector: 'app-alerta',
  templateUrl: './alerta.html',
  host: { class: 'd-block' },
})
export class Alerta {
  readonly mensaje = input('');
}
