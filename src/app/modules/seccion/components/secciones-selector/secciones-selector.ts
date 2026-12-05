import { Component, input, output } from '@angular/core';
import { Boton } from '../../../../shared/ui/boton/boton';
import { Tarjeta } from '../../../../shared/ui/tarjeta/tarjeta';
import { Seccion } from '../../models/seccion.model';

/** Tarjetas de secciones con un botón para entrar a su contenido (cursos, matrículas o asignaciones). */
@Component({
  selector: 'app-secciones-selector',
  imports: [Boton, Tarjeta],
  templateUrl: './secciones-selector.html',
})
export class SeccionesSelector {
  readonly secciones = input.required<Seccion[]>();
  readonly icono = input('bi-people');
  readonly detalle = input.required<(seccion: Seccion) => string>();
  readonly textoBoton = input.required<string>();
  readonly elegir = output<number>();
}
