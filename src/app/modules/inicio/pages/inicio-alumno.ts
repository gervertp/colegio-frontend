import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { CalificacionService } from '../../calificacion/services/calificacion.service';
import { CursoService } from '../../curso/services/curso.service';
import { mensajeError } from '../../../shared/exception/mensaje-error';
import { RUTAS } from '../../../shared/routing/rutas';

@Component({
  selector: 'app-inicio-alumno',
  imports: [RouterLink],
  template: `
    <section class="pagina">
      <header class="page-heading"><h1>Panel del alumno</h1></header>
      @if (error()) { <div class="alert alert-danger">{{ error() }}</div> }
      <div class="tarjetas">
        <a class="tarjeta" [routerLink]="rutas.alumno.cursos"><i class="bi bi-journal-bookmark"></i><div><strong>{{ cursos() }}</strong><span>Cursos</span></div></a>
        <a class="tarjeta" [routerLink]="rutas.alumno.notas"><i class="bi bi-award"></i><div><strong>{{ notas() }}</strong><span>Calificaciones</span></div></a>
      </div>
    </section>
  `,
})
export class InicioAlumno {
  readonly rutas = RUTAS;
  private readonly cursosServicio = inject(CursoService);
  private readonly notasServicio = inject(CalificacionService);
  readonly cursos = signal(0);
  readonly notas = signal(0);
  readonly error = signal('');

  constructor() {
    forkJoin({ cursos: this.cursosServicio.listar(), notas: this.notasServicio.listar() }).subscribe({
      next: (datos) => { this.cursos.set(datos.cursos.length); this.notas.set(datos.notas.length); },
      error: (err: unknown) => this.error.set(mensajeError(err)),
    });
  }
}
