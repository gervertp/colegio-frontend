import { Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Encabezado } from '../../../../shared/ui/encabezado/encabezado';
import { Alerta } from '../../../../shared/ui/alerta/alerta';
import { Boton } from '../../../../shared/ui/boton/boton';
import { Curso } from '../../models/curso.model';
import { Tarjeta } from '../../../../shared/ui/tarjeta/tarjeta';
import { Buscador } from '../../../../shared/ui/buscador/buscador';
import { coincide } from '../../../../shared/utils/texto';

/** Pantalla "Mis cursos" compartida por alumno y docente: solo cambia lo que recibe por parámetros. */
@Component({
  selector: 'app-pagina-cursos',
  imports: [Encabezado, Alerta, Boton, RouterLink, Buscador, Tarjeta],
  templateUrl: './pagina-cursos.html',
})
export class PaginaCursos {
  readonly cursos = input.required<Curso[]>();
  readonly cargando = input(false);
  readonly error = input('');
  readonly titulo = input('Mis cursos');
  readonly mensajeVacio = input('No tienes cursos.');
  readonly mostrarDocente = input(false);
  readonly textoBoton = input.required<string>();
  readonly rutaBase = input.required<string>();

  readonly busqueda = signal('');
  readonly filtrados = computed(() => this.cursos().filter((curso) => coincide([curso.nombre, curso.nombreSeccion], this.busqueda())));
}
