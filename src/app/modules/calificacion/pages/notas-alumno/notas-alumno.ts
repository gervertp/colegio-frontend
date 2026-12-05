import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Encabezado } from '../../../../shared/ui/encabezado/encabezado';
import { Alerta } from '../../../../shared/ui/alerta/alerta';
import { Boton } from '../../../../shared/ui/boton/boton';
import { NotasTabla } from '../../components/notas-tabla/notas-tabla';
import { Curso } from '../../../curso/models/curso.model';
import { Nota, Promedio } from '../../models/nota.model';
import { CalificacionService } from '../../services/calificacion.service';
import { CursoService } from '../../../curso/services/curso.service';
import { mensajeError } from '../../../../shared/exception/mensaje-error';
import { NOTAS_REQUERIDAS } from '../../utils/promedio';
import { ResaltarNotaDirective } from '../../directives/resaltar-nota.directive';
import { ResultadoNotaPipe } from '../../pipes/resultado-nota.pipe';
import { RUTAS } from '../../../../shared/routing/rutas';

@Component({
  selector: 'app-notas-alumno',
  imports: [Encabezado, Alerta, Boton, RouterLink, ResultadoNotaPipe, ResaltarNotaDirective, NotasTabla],
  templateUrl: './notas-alumno.html',
})
export class NotasAlumno {
  readonly rutas = RUTAS;
  private readonly notasServicio = inject(CalificacionService);
  private readonly cursosServicio = inject(CursoService);
  private readonly route = inject(ActivatedRoute);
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
  readonly requeridas = NOTAS_REQUERIDAS;

  notasDe(idCurso: number): Nota[] {
    return this.notas().filter((nota) => nota.idCurso === idCurso);
  }

  promedioDe(idCurso: number): number | null {
    const item = this.promedios().find((x) => x.idCurso === idCurso);
    return item && item.cantidad >= NOTAS_REQUERIDAS ? item.promedio : null;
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
