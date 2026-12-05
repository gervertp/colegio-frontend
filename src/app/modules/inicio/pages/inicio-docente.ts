import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Curso } from '../../curso/models/curso.model';
import { CalificacionService } from '../../calificacion/services/calificacion.service';
import { CursoService } from '../../curso/services/curso.service';
import { mensajeError } from '../../../shared/exception/mensaje-error';
import { RUTAS } from '../../../shared/routing/rutas';

@Component({
  selector: 'app-inicio-docente',
  imports: [RouterLink],
  template: `
    <section class="pagina">
      <header class="page-heading"><h1>Panel del docente</h1></header>
      @if (error()) { <div class="alert alert-danger">{{ error() }}</div> }
      <div class="tarjetas">
        <a class="tarjeta" [routerLink]="rutas.docente.cursos"><i class="bi bi-journal-bookmark"></i><div><strong>{{ cursos().length }}</strong><span>Cursos asignados</span></div></a>
        <a class="tarjeta" [routerLink]="rutas.docente.calificaciones"><i class="bi bi-clipboard-check"></i><div><strong>{{ notas() }}</strong><span>Calificaciones</span></div></a>
      </div>
    </section>
  `,
})
export class InicioDocente {
  readonly rutas = RUTAS;
  private readonly cursosServicio = inject(CursoService);
  private readonly notasServicio = inject(CalificacionService);
  readonly cursos = signal<Curso[]>([]);
  readonly notas = signal(0);
  readonly error = signal('');

  constructor() {
    forkJoin({ cursos: this.cursosServicio.listar(), notas: this.notasServicio.listar() }).subscribe({
      next: (datos) => { this.cursos.set(datos.cursos); this.notas.set(datos.notas.length); },
      error: (err: unknown) => this.error.set(mensajeError(err)),
    });
  }
}
