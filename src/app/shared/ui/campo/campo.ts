import { Component, input } from '@angular/core';

/** Campo de formulario: etiqueta, control (proyectado), texto de ayuda y mensaje de error. */
@Component({
  selector: 'app-campo',
  host: { class: 'd-block mb-3' },
  templateUrl: './campo.html',
})
export class Campo {
  readonly etiqueta = input.required<string>();
  readonly para = input.required<string>();
  readonly requerido = input(false);
  readonly opcional = input(false);
  readonly ayuda = input('');
  /** Vacío mientras el campo sea válido. */
  readonly error = input<string | false | null>('');
}
