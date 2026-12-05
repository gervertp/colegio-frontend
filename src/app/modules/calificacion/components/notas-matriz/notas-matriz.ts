import { DecimalPipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { Boton } from '../../../../shared/ui/boton/boton';
import { PaginarPipe } from '../../../../shared/pipes/paginar.pipe';
import { Paginacion } from '../../../../shared/ui/paginacion/paginacion';
import { ResaltarNotaDirective } from '../../directives/resaltar-nota.directive';
import { FilaNotas } from '../../models/fila-notas.model';
import { Nota } from '../../models/nota.model';
import { ResultadoNotaPipe } from '../../pipes/resultado-nota.pipe';
import { PONDERACIONES } from '../../utils/promedio';

/** Matriz de calificaciones: una fila por alumno, tres notas y el promedio final. */
@Component({
  selector: 'app-notas-matriz',
  imports: [Boton, DecimalPipe, PaginarPipe, Paginacion, ResaltarNotaDirective, ResultadoNotaPipe],
  templateUrl: './notas-matriz.html',
})
export class NotasMatriz {
  readonly filas = input.required<FilaNotas[]>();
  readonly cargando = input(false);
  readonly porPagina = input.required<number>();
  readonly pagina = input.required<number>();
  readonly paginaChange = output<number>();
  readonly agregar = output<number>();
  readonly editar = output<Nota>();
  readonly eliminar = output<Nota>();
  readonly columnas = [0, 1, 2];
  readonly pesos = PONDERACIONES;
}
