import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Asignacion } from '../../asignacion/models/asignacion.model';
import { Curso } from '../../curso/models/curso.model';
import { Docente } from '../models/docente.model';
import { Matricula } from '../../matricula/models/matricula.model';
import { AsignacionService } from '../../asignacion/services/asignacion.service';
import { CursoService } from '../../curso/services/curso.service';
import { DocenteService } from '../services/docente.service';
import { MatriculaService } from '../../matricula/services/matricula.service';
import { mensajeError } from '../../../shared/exception/mensaje-error';
import { RUTAS } from '../../../shared/routing/rutas';

@Component({
  selector: 'app-docente-detalle',
  imports: [RouterLink],
  template: `
    <section class="pagina">
      <header class="page-heading">
        <h1>Detalle del docente</h1>
        <a class="btn btn-outline-secondary" [routerLink]="rutas.admin.docentes">Volver</a>
      </header>
      @if (error()) { <div class="alert alert-danger" role="alert">{{ error() }}</div> }
      @if (docente(); as d) {
        <article class="panel mb-4">
          <dl class="ficha">
            <dt>Código</dt><dd>{{ d.codigo }}</dd>
            <dt>Docente</dt><dd>{{ d.apellido }}, {{ d.nombre }}</dd>
            <dt>DNI</dt><dd>{{ d.dni }}</dd>
            <dt>Correo</dt><dd>{{ d.email }}</dd>
            <dt>Estado</dt><dd><span [class]="d.estado ? 'estado-on' : 'estado-off'">{{ d.estado ? 'Activo' : 'Inactivo' }}</span></dd>
            <dt>Especialidad</dt><dd>{{ d.especialidad || '—' }}</dd>
            <dt>Grado académico</dt><dd>{{ d.gradoAcademico || '—' }}</dd>
            <dt>Teléfono</dt><dd>{{ d.telefono || '—' }}</dd>
          </dl>
        </article>

        <h2 class="h5">Cursos que dicta</h2>
        <section class="panel">
          <div class="table-responsive">
            <table class="table table-striped align-middle mb-0">
              <thead><tr><th>Curso</th><th>Sección</th><th>Periodo</th><th>Alumnos</th><th>Estado</th></tr></thead>
              <tbody>
                @for (fila of filas(); track fila.asignacion.idAsignacion) {
                  <tr>
                    <td>{{ fila.asignacion.nombreCurso }}</td>
                    <td>{{ fila.asignacion.nombreSeccion }}</td>
                    <td>{{ fila.periodo }}</td>
                    <td>{{ fila.alumnos }}</td>
                    <td><span [class]="fila.asignacion.estado ? 'estado-on' : 'estado-off'">{{ fila.asignacion.estado ? 'Asignado' : 'Retirado' }}</span></td>
                  </tr>
                } @empty { <tr><td colspan="5" class="empty-state" style="padding: 24px !important">Todavía no tiene cursos asignados.</td></tr> }
              </tbody>
            </table>
          </div>
        </section>
      }
    </section>
  `,
})
export class DocenteDetalle {
  readonly rutas = RUTAS;
  private readonly route = inject(ActivatedRoute);
  private readonly docentes = inject(DocenteService);
  private readonly asignacionesServicio = inject(AsignacionService);
  private readonly cursosServicio = inject(CursoService);
  private readonly matriculasServicio = inject(MatriculaService);
  readonly docente = signal<Docente | null>(null);
  private readonly asignaciones = signal<Asignacion[]>([]);
  private readonly cursos = signal<Curso[]>([]);
  private readonly matriculas = signal<Matricula[]>([]);
  readonly error = signal('');
  readonly filas = computed(() =>
    [...this.asignaciones()]
      .sort((a, b) => Number(b.estado) - Number(a.estado) || b.idAsignacion - a.idAsignacion)
      .map((asignacion) => ({
        asignacion,
        periodo: this.cursos().find((c) => c.idCurso === asignacion.idCurso)?.periodoAcademico ?? '—',
        alumnos: this.matriculas().filter((m) => m.estado && m.idSeccion === asignacion.idSeccion).length,
      })),
  );

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    forkJoin({
      docente: this.docentes.obtener(id),
      asignaciones: this.asignacionesServicio.listar(),
      cursos: this.cursosServicio.listar(),
      matriculas: this.matriculasServicio.listar(),
    }).subscribe({
      next: (d) => {
        this.docente.set(d.docente);
        this.asignaciones.set(d.asignaciones.filter((a) => a.idDocente === id));
        this.cursos.set(d.cursos);
        this.matriculas.set(d.matriculas);
      },
      error: (err: unknown) => this.error.set(mensajeError(err)),
    });
  }
}
