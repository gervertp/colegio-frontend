import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Curso, Nota, Promedio } from '../../../modelos/entidades';
import { CalificacionService } from '../../../servicios/calificacion.service';
import { CursoService } from '../../../servicios/curso.service';
import { fechaCorta } from '../../../shared/fecha';
import { mensajeError } from '../../../shared/mensaje-error';
import { ResaltarNotaDirective } from '../../../shared/resaltar-nota.directive';
import { ResultadoNotaPipe } from '../../../shared/resultado-nota.pipe';

@Component({
  selector: 'app-notas-alumno',
  imports: [RouterLink, ResultadoNotaPipe, ResaltarNotaDirective],
  templateUrl: './notas.html',
})
export class NotasAlumno {
  private readonly notasServicio = inject(CalificacionService);
  private readonly cursosServicio = inject(CursoService);
  private readonly route = inject(ActivatedRoute);
  readonly fecha = fechaCorta;
  readonly cursos = signal<Curso[]>([]);
  readonly notas = signal<Nota[]>([]);
  readonly promedios = signal<Promedio[]>([]);
  readonly cursoId = signal<number | null>(null);
  readonly error = signal('');
  readonly cursoActual = computed(() => this.cursos().find((curso) => curso.idCurso === this.cursoId()) ?? null);
  readonly visibles = computed(() => {
    const id = this.cursoId();
    return this.notas().filter((nota) => id == null || nota.idCurso === id);
  });
  readonly promedioVisible = computed(() => this.promedios().find((item) => item.idCurso === this.cursoId()) ?? null);

  promedioDe(idCurso: number): number | null {
    return this.promedios().find((item) => item.idCurso === idCurso)?.promedio ?? null;
  }

  constructor() {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      this.cursoId.set(id ? Number(id) : null);
      this.cargar();
    });
  }

  private cargar(): void {
    forkJoin({ cursos: this.cursosServicio.listar(), notas: this.notasServicio.listar(undefined, this.cursoId() ?? undefined) }).subscribe({
      next: ({ cursos, notas }) => {
        this.cursos.set(cursos);
        this.notas.set(notas);
        this.error.set('');
        const idAlumno = notas[0]?.idAlumno;
        if (!idAlumno) { this.promedios.set([]); return; }
        const ids = this.cursoId() ? [this.cursoId()!] : [...new Set(notas.map((nota) => nota.idCurso))];
        if (ids.length === 0) return;
        forkJoin(ids.map((idCurso) => this.notasServicio.promedio(idAlumno, idCurso))).subscribe({
          next: (promedios) => this.promedios.set(promedios),
          error: (err: unknown) => this.error.set(mensajeError(err)),
        });
      },
      error: (err: unknown) => this.error.set(mensajeError(err)),
    });
  }
}
