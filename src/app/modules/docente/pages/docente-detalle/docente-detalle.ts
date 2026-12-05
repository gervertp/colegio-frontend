import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Ficha } from '../../../../shared/ui/ficha/ficha';
import { Encabezado } from '../../../../shared/ui/encabezado/encabezado';
import { Alerta } from '../../../../shared/ui/alerta/alerta';
import { Boton } from '../../../../shared/ui/boton/boton';
import { Asignacion } from '../../../asignacion/models/asignacion.model';
import { Curso } from '../../../curso/models/curso.model';
import { DocenteCursosTabla } from '../../components/docente-cursos-tabla/docente-cursos-tabla';
import { Docente } from '../../models/docente.model';
import { Matricula } from '../../../matricula/models/matricula.model';
import { AsignacionService } from '../../../asignacion/services/asignacion.service';
import { CursoService } from '../../../curso/services/curso.service';
import { DocenteService } from '../../services/docente.service';
import { MatriculaService } from '../../../matricula/services/matricula.service';
import { mensajeError } from '../../../../shared/exception/mensaje-error';
import { RUTAS } from '../../../../shared/routing/rutas';

@Component({
  selector: 'app-docente-detalle',
  imports: [Ficha, Encabezado, Alerta, Boton, RouterLink, DocenteCursosTabla],
  templateUrl: './docente-detalle.html',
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
