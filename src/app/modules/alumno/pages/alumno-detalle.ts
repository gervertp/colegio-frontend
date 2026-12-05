import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Alumno } from '../models/alumno.model';
import { Curso } from '../../curso/models/curso.model';
import { Matricula } from '../../matricula/models/matricula.model';
import { Nota } from '../../calificacion/models/nota.model';
import { AlumnoService } from '../services/alumno.service';
import { CalificacionService } from '../../calificacion/services/calificacion.service';
import { CursoService } from '../../curso/services/curso.service';
import { MatriculaService } from '../../matricula/services/matricula.service';
import { fechaCorta } from '../../../shared/utils/fecha';
import { mensajeError } from '../../../shared/exception/mensaje-error';
import { PONDERACIONES, promedioFinal } from '../../calificacion/utils/promedio';
import { ResaltarNotaDirective } from '../../calificacion/directives/resaltar-nota.directive';
import { ResultadoNotaPipe } from '../../calificacion/pipes/resultado-nota.pipe';
import { RUTAS } from '../../../shared/routing/rutas';

@Component({
  selector: 'app-alumno-detalle',
  imports: [DecimalPipe, RouterLink, ResaltarNotaDirective, ResultadoNotaPipe],
  template: `
    <section class="pagina">
      <header class="page-heading">
        <h1>Detalle del alumno</h1>
        <a class="btn btn-outline-secondary" [routerLink]="rutas.admin.alumnos">Volver</a>
      </header>
      @if (error()) { <div class="alert alert-danger" role="alert">{{ error() }}</div> }
      @if (alumno(); as a) {
        <article class="panel mb-4">
          <dl class="ficha">
            <dt>Código</dt><dd>{{ a.codigo }}</dd>
            <dt>Alumno</dt><dd>{{ a.apellido }}, {{ a.nombre }}</dd>
            <dt>DNI</dt><dd>{{ a.dni }}</dd>
            <dt>Correo</dt><dd>{{ a.email }}</dd>
            <dt>Estado</dt><dd><span [class]="a.estado ? 'estado-on' : 'estado-off'">{{ a.estado ? 'Activo' : 'Inactivo' }}</span></dd>
            <dt>Fecha de nacimiento</dt><dd>{{ a.fechaNacimiento ? fecha(a.fechaNacimiento) : '—' }}</dd>
            <dt>DNI del apoderado</dt><dd>{{ a.dniApoderado || '—' }}</dd>
            <dt>Teléfono</dt><dd>{{ a.telefono || '—' }}</dd>
          </dl>
        </article>

        <h2 class="h5">Grado y sección</h2>
        <section class="panel mb-4">
          <div class="table-responsive">
            <table class="table table-striped align-middle mb-0">
              <thead><tr><th>Sección</th><th>Periodo</th><th>Fecha de matrícula</th><th>Estado</th></tr></thead>
              <tbody>
                @for (m of matriculas(); track m.idMatricula) {
                  <tr>
                    <td>{{ m.nombreSeccion }}</td>
                    <td>{{ m.periodoAcademico }}</td>
                    <td>{{ fecha(m.fechaMatricula) }}</td>
                    <td><span [class]="m.estado ? 'estado-on' : 'estado-off'">{{ m.estado ? 'Matriculado' : 'Dado de baja' }}</span></td>
                  </tr>
                } @empty { <tr><td colspan="4" class="empty-state" style="padding: 24px !important">Todavía no está matriculado en ninguna sección.</td></tr> }
              </tbody>
            </table>
          </div>
        </section>

        <h2 class="h5">Cursos que lleva</h2>
        <section class="panel">
          <div class="table-responsive">
            <table class="table table-striped align-middle mb-0">
              <thead><tr><th>Curso</th><th>Sección</th><th>Docente</th>@for (i of columnas; track i) { <th>Calificación {{ i + 1 }} <span class="peso-th">· {{ pesos[i] }}%</span></th> }<th>Promedio final <span class="peso-th">(ponderado)</span></th></tr></thead>
              <tbody>
                @for (fila of filas(); track fila.curso.idCurso) {
                  <tr>
                    <td>{{ fila.curso.nombre }}</td>
                    <td>{{ fila.curso.nombreSeccion }}</td>
                    <td>{{ fila.curso.nombresDocentes || 'Por asignar' }}</td>
                    @for (i of columnas; track i) {
                      @let n = fila.notas[i];
                      <td>
                        @if (n) { <span class="nota-chip" [appResaltarNota]="n.calificacion" [title]="n.nombreEvaluacion + ' · ' + n.ponderacion + '%'">{{ n.calificacion | number: '1.2-2' }}</span> }
                        @else { <span class="ayuda">—</span> }
                      </td>
                    }
                    <td>
                      @if (fila.promedio !== null) { <span class="fw-semibold" [appResaltarNota]="fila.promedio">{{ fila.promedio | resultadoNota }}</span> }
                      @else { <span class="ayuda">Pendiente · {{ fila.notas.length }} de 3</span> }
                    </td>
                  </tr>
                } @empty { <tr><td colspan="7" class="empty-state" style="padding: 24px !important">No tiene cursos: necesita una matrícula activa.</td></tr> }
              </tbody>
            </table>
          </div>
        </section>
      }
    </section>
  `,
})
export class AlumnoDetalle {
  readonly rutas = RUTAS;
  private readonly route = inject(ActivatedRoute);
  private readonly alumnos = inject(AlumnoService);
  private readonly matriculasServicio = inject(MatriculaService);
  private readonly cursosServicio = inject(CursoService);
  private readonly notasServicio = inject(CalificacionService);
  readonly fecha = fechaCorta;
  readonly alumno = signal<Alumno | null>(null);
  readonly matriculas = signal<Matricula[]>([]);
  private readonly cursos = signal<Curso[]>([]);
  private readonly notas = signal<Nota[]>([]);
  readonly error = signal('');
  readonly columnas = [0, 1, 2];
  readonly pesos = PONDERACIONES;
  readonly filas = computed(() => {
    const secciones = new Set(this.matriculas().filter((m) => m.estado).map((m) => m.idSeccion));
    return this.cursos()
      .filter((curso) => curso.estado && secciones.has(curso.idSeccion))
      .map((curso) => {
        const notas = this.notas().filter((n) => n.idCurso === curso.idCurso).sort((a, b) => a.idNota - b.idNota);
        return { curso, notas, promedio: promedioFinal(notas) };
      });
  });

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    forkJoin({
      alumno: this.alumnos.obtener(id),
      matriculas: this.matriculasServicio.listar(),
      cursos: this.cursosServicio.listar(),
      notas: this.notasServicio.listar(id),
    }).subscribe({
      next: (d) => {
        this.alumno.set(d.alumno);
        this.matriculas.set(d.matriculas.filter((m) => m.idAlumno === id).sort((a, b) => b.idMatricula - a.idMatricula));
        this.cursos.set(d.cursos);
        this.notas.set(d.notas);
      },
      error: (err: unknown) => this.error.set(mensajeError(err)),
    });
  }
}
