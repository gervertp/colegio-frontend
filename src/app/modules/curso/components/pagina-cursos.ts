import { Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Curso } from '../models/curso.model';
import { Buscador } from '../../../shared/ui/buscador';
import { coincide } from '../../../shared/utils/texto';

/** Pantalla "Mis cursos" compartida por alumno y docente: solo cambia lo que recibe por parámetros. */
@Component({
  selector: 'app-pagina-cursos',
  imports: [RouterLink, Buscador],
  template: `
    <section class="pagina">
      <header class="page-heading"><h1>{{ titulo() }}</h1></header>
      @if (error()) { <div class="alert alert-danger">{{ error() }}</div> }
      <app-buscador [valor]="busqueda()" (buscar)="busqueda.set($event)" placeholder="Curso o sección" ariaLabel="Buscar cursos" />
      @if (cargando()) {
        <p class="ayuda">Cargando…</p>
      } @else if (filtrados().length === 0) {
        <section class="panel"><p class="empty-state">{{ mensajeVacio() }}</p></section>
      } @else {
        <div class="curso-grid">
          @for (curso of filtrados(); track curso.idCurso) {
            <article class="curso-card">
              <h2>{{ curso.nombre }}</h2>
              @if (mostrarDocente()) {
                <p class="curso-linea"><i class="bi bi-person"></i> Docente: {{ curso.nombresDocentes || 'Por asignar' }}</p>
              }
              <p class="curso-linea"><i class="bi bi-diagram-3"></i> {{ curso.nombreSeccion }}</p>
              <p class="curso-linea"><i class="bi bi-calendar3"></i> Periodo {{ curso.periodoAcademico }}</p>
              @if (curso.descripcion) { <p class="curso-linea"><i class="bi bi-journal-text"></i> {{ curso.descripcion }}</p> }
              <a class="btn btn-primary" [routerLink]="[rutaBase(), curso.idCurso]">{{ textoBoton() }}</a>
            </article>
          }
        </div>
      }
    </section>
  `,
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
