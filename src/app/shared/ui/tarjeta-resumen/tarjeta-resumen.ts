import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Tarjeta de los paneles de inicio: icono, total y enlace. */
@Component({
  selector: 'app-tarjeta-resumen',
  imports: [RouterLink],
  templateUrl: './tarjeta-resumen.html',
})
export class TarjetaResumen {
  readonly icono = input.required<string>();
  readonly total = input.required<number>();
  readonly titulo = input.required<string>();
  readonly ruta = input.required<string>();
}
