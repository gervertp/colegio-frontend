import { Component, input, output } from '@angular/core';
import { Boton } from '../boton/boton';

/** Pie común de las ventanas de registro: Cancelar y Guardar. */
@Component({
  selector: 'app-pie-modal',
  imports: [Boton],
  templateUrl: './pie-modal.html',
})
export class PieModal {
  readonly guardando = input(false);
  readonly cancelar = output<void>();
}
