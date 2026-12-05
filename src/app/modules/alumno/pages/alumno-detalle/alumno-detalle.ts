import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Ficha } from '../../../../shared/ui/ficha/ficha';
import { Encabezado } from '../../../../shared/ui/encabezado/encabezado';
import { Alerta } from '../../../../shared/ui/alerta/alerta';
import { Boton } from '../../../../shared/ui/boton/boton';
import { AlumnoCursosTabla } from '../../components/alumno-cursos-tabla/alumno-cursos-tabla';
import { AlumnoMatriculasTabla } from '../../components/alumno-matriculas-tabla/alumno-matriculas-tabla';
import { Alumno } from '../../models/alumno.model';
import { Curso } from '../../../curso/models/curso.model';
import { Matricula } from '../../../matricula/models/matricula.model';
import { Nota } from '../../../calificacion/models/nota.model';
import { AlumnoService } from '../../services/alumno.service';
import { CalificacionService } from '../../../calificacion/services/calificacion.service';
import { CursoService } from '../../../curso/services/curso.service';
import { MatriculaService } from '../../../matricula/services/matricula.service';
import { fechaCorta } from '../../../../shared/utils/fecha';
import { mensajeError } from '../../../../shared/exception/mensaje-error';
import { promedioFinal } from '../../../calificacion/utils/promedio';
import { RUTAS } from '../../../../shared/routing/rutas';

@Component({
  selector: 'app-alumno-detalle',
  imports: [Ficha, Encabezado, Alerta, Boton, RouterLink, AlumnoMatriculasTabla, AlumnoCursosTabla],
  templateUrl: './alumno-detalle.html',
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
