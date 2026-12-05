import { Component, input } from '@angular/core';

export interface DatoFicha {
  etiqueta: string;
  valor: string | number | null | undefined;
  /** Clase CSS para mostrar el valor como insignia. */
  clase?: string;
}

/** Ficha de detalle: lista de datos con su etiqueta. */
@Component({
  selector: 'app-ficha',
  host: { class: 'd-block' },
  templateUrl: './ficha.html',
})
export class Ficha {
  readonly datos = input.required<DatoFicha[]>();
}
