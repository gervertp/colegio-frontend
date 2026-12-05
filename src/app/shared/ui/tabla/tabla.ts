import { Component, computed, input, linkedSignal, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PaginarPipe } from '../../pipes/paginar.pipe';
import { Boton } from '../boton/boton';
import { Paginacion } from '../paginacion/paginacion';
import { AccionTabla, Columna } from './tabla.model';

/** Tabla única de la aplicación: columnas, acciones, carga, mensaje vacío y paginación. */
@Component({
  selector: 'app-tabla',
  imports: [RouterLink, Boton, Paginacion, PaginarPipe],
  templateUrl: './tabla.html',
})
export class Tabla<T> {
  readonly datos = input.required<T[]>();
  readonly columnas = input.required<Columna<T>[]>();
  readonly acciones = input<AccionTabla<T>[]>([]);
  readonly cargando = input(false);
  readonly vacio = input('No hay datos para mostrar.');
  /** Filas por página; con 0 no se pagina. */
  readonly porPagina = input(8);
  /** Sin fondo propio, para usarla dentro de otro panel. */
  readonly plana = input(false);
  readonly accion = output<{ clave: string; fila: T }>();

  /** Vuelve a la primera página cuando cambia la cantidad de filas (por ejemplo, al buscar). */
  readonly pagina = linkedSignal({ source: () => this.datos().length, computation: () => 1 });
  readonly tamano = computed(() => this.porPagina() || Math.max(1, this.datos().length));
  readonly totalColumnas = computed(() => this.columnas().length + (this.acciones().length ? 1 : 0));

  texto(columna: Columna<T>, fila: T): string | number {
    const valor = columna.valor(fila);
    return valor === null || valor === undefined || valor === '' ? '—' : valor;
  }
}
