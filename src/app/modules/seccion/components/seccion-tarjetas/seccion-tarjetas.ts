import { Component, input, output } from '@angular/core';
import { Boton } from '../../../../shared/ui/boton/boton';
import { Tarjeta } from '../../../../shared/ui/tarjeta/tarjeta';
import { Seccion } from '../../models/seccion.model';

/** Tarjetas de secciones con las acciones de administración. */
@Component({
  selector: 'app-seccion-tarjetas',
  imports: [Boton, Tarjeta],
  templateUrl: './seccion-tarjetas.html',
})
export class SeccionTarjetas {
  readonly secciones = input.required<Seccion[]>();
  readonly editar = output<Seccion>();
  readonly baja = output<Seccion>();
}
