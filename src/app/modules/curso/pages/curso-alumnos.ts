import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Alumno } from '../../alumno/models/alumno.model';
import { Curso } from '../models/curso.model';
import { AlumnoService } from '../../alumno/services/alumno.service';
import { CursoService } from '../services/curso.service';
import { mensajeError } from '../../../shared/exception/mensaje-error';
import { Paginacion } from '../../../shared/ui/paginacion/paginacion';
import { PaginarPipe } from '../../../shared/pipes/paginar.pipe';
import { coincide } from '../../../shared/utils/texto';
import { Buscador } from '../../../shared/ui/buscador';
import { RUTAS } from '../../../shared/routing/rutas';

@Component({
  selector: 'app-curso-alumnos-docente',
  imports: [Buscador, RouterLink, PaginarPipe, Paginacion],
  template: `
    <section class="pagina">
      <header class="page-heading">
        <div>
          <h1>{{ curso()?.nombre ?? 'Curso' }}</h1>
          @if (curso(); as c) { <p class="ayuda">{{ c.nombreSeccion }} · {{ c.periodoAcademico }} · {{ alumnos().length }} alumnos</p> }
        </div>
        <div class="page-actions">
          <a class="btn btn-outline-secondary" [routerLink]="rutas.docente.cursos">Volver</a>
          @if (curso(); as c) { <a class="btn btn-primary" [routerLink]="[rutas.docente.calificaciones, c.idCurso]"><i class="bi bi-clipboard-check"></i> Ver calificaciones</a> }
        </div>
      </header>
      @if (error()) { <div class="alert alert-danger">{{ error() }}</div> }
      <app-buscador [valor]="busqueda()" (buscar)="buscar($event)" placeholder="Alumno, código o DNI" ariaLabel="Buscar alumnos" />
      <section class="panel">
        <div class="table-responsive">
          <table class="table table-striped align-middle mb-0">
            <thead><tr><th>Código</th><th>Alumno</th><th>DNI</th><th>Correo</th></tr></thead>
            <tbody>
              @if (cargando()) { <tr><td colspan="4" class="empty-state">Cargando…</td></tr> }
              @else {
                @for (alumno of filtrados() | paginar: paginaVisible() : porPagina; track alumno.idAlumno) {
                  <tr>
                    <td>{{ alumno.codigo }}</td>
                    <td>{{ alumno.apellido }}, {{ alumno.nombre }}</td>
                    <td>{{ alumno.dni }}</td>
                    <td>{{ alumno.email }}</td>
                  </tr>
                } @empty { <tr><td colspan="4" class="empty-state">No hay alumnos matriculados en este curso.</td></tr> }
              }
            </tbody>
          </table>
        </div>
        <div class="table-footer"><app-paginacion [total]="filtrados().length" [porPagina]="porPagina" [pagina]="paginaVisible()" (paginaChange)="pagina.set($event)" /></div>
      </section>
    </section>
  `,
})
export class CursoAlumnosDocente {
  readonly rutas = RUTAS;
  private readonly cursosServicio = inject(CursoService);
  private readonly alumnosServicio = inject(AlumnoService);
  private readonly route = inject(ActivatedRoute);
  readonly porPagina = 10;
  readonly curso = signal<Curso | null>(null);
  readonly alumnos = signal<Alumno[]>([]);
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly busqueda = signal('');
  readonly pagina = signal(1);
  readonly filtrados = computed(() =>
    this.alumnos()
      .filter((a) => coincide([a.codigo, a.dni, a.nombre, a.apellido], this.busqueda()))
      .sort((a, b) => b.idAlumno - a.idAlumno),
  );
  readonly paginaVisible = computed(() => Math.min(this.pagina(), Math.max(1, Math.ceil(this.filtrados().length / this.porPagina))));

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    forkJoin({ curso: this.cursosServicio.obtener(id), alumnos: this.alumnosServicio.listar(id) }).subscribe({
      next: ({ curso, alumnos }) => { this.curso.set(curso); this.alumnos.set(alumnos); this.cargando.set(false); },
      error: (err: unknown) => { this.cargando.set(false); this.error.set(mensajeError(err)); },
    });
  }

  buscar(texto: string): void { this.busqueda.set(texto); this.pagina.set(1); }
}
