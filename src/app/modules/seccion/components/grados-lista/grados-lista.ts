import { Component, input, output } from '@angular/core';
import { Boton } from '../../../../shared/ui/boton/boton';
import { Tarjeta } from '../../../../shared/ui/tarjeta/tarjeta';
import { Seccion } from '../../models/seccion.model';
import { GrupoNivel } from '../../utils/agrupar-secciones';

/** Tarjetas de grados agrupadas por nivel. */
@Component({
  selector: 'app-grados-lista',
  imports: [Boton, Tarjeta],
  templateUrl: './grados-lista.html',
})
export class GradosLista {
  readonly grupos = input.required<GrupoNivel<Seccion>[]>();
  readonly ver = output<{ nivel: 'PRIMARIA' | 'SECUNDARIA'; titulo: string }>();
}
