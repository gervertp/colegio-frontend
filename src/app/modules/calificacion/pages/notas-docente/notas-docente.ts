import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { Encabezado } from '../../../../shared/ui/encabezado/encabezado';
import { Alerta } from '../../../../shared/ui/alerta/alerta';
import { Boton } from '../../../../shared/ui/boton/boton';
import { mensajeError } from '../../../../shared/exception/mensaje-error';
import { RUTAS } from '../../../../shared/routing/rutas';
import { avisarError, avisarOk, confirmar } from '../../../../shared/ui/avisos';
import { Buscador } from '../../../../shared/ui/buscador/buscador';
import { Tarjeta } from '../../../../shared/ui/tarjeta/tarjeta';
import { coincide } from '../../../../shared/utils/texto';
import { Alumno } from '../../../alumno/models/alumno.model';
import { AlumnoService } from '../../../alumno/services/alumno.service';
import { Curso } from '../../../curso/models/curso.model';
import { CursoService } from '../../../curso/services/curso.service';
import { NotaForm } from '../../components/nota-form/nota-form';
import { NotasMatriz } from '../../components/notas-matriz/notas-matriz';
import { Nota } from '../../models/nota.model';
import { CalificacionService } from '../../services/calificacion.service';
import { promedioFinal } from '../../utils/promedio';

@Component({
  selector: 'app-notas-docente',
  imports: [Encabezado, Alerta, Boton, Buscador, RouterLink, Tarjeta, NotasMatriz, NotaForm],
  templateUrl: './notas-docente.html',
})
export class NotasDocente {
  readonly rutas = RUTAS;
  private readonly servicio = inject(CalificacionService);
  private readonly cursosServicio = inject(CursoService);
  private readonly alumnosServicio = inject(AlumnoService);
  private readonly route = inject(ActivatedRoute);
  readonly porPagina = 8;
  readonly cursos = signal<Curso[]>([]);
  readonly alumnos = signal<Alumno[]>([]);
  readonly notas = signal<Nota[]>([]);
  readonly cursoId = signal<number | null>(null);
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly busqueda = signal('');
  readonly pagina = signal(1);
  readonly cursoActual = computed(() => this.cursos().find((curso) => curso.idCurso === this.cursoId()) ?? null);
  readonly filas = computed(() =>
    this.alumnos()
      .filter((alumno) => coincide([alumno.codigo, alumno.nombre, alumno.apellido, alumno.dni], this.busqueda()))
      .sort((a, b) => b.idAlumno - a.idAlumno)
      .map((alumno) => {
        const notas = this.notas().filter((nota) => nota.idAlumno === alumno.idAlumno).sort((a, b) => a.idNota - b.idNota);
        return { alumno, notas, promedio: promedioFinal(notas) };
      }),
  );
  readonly paginaVisible = computed(() => Math.min(this.pagina(), Math.max(1, Math.ceil(this.filas().length / this.porPagina))));

  constructor() {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      this.cursoId.set(id ? Number(id) : null);
      this.cargar();
    });
  }

  buscar(texto: string): void { this.busqueda.set(texto); this.pagina.set(1); }

  async eliminar(nota: Nota): Promise<void> {
    const ok = await confirmar('Eliminar calificación', 'Esta nota se borra de forma permanente.');
    if (!ok) return;
    this.servicio.eliminar(nota.idNota).subscribe({
      next: () => { avisarOk('Calificación eliminada'); this.cargar(); },
      error: (err: unknown) => avisarError(mensajeError(err)),
    });
  }

  private cargarAlumnos(idCurso: number | null): void {
    if (!idCurso) {
      this.alumnos.set([]);
      return;
    }
    this.alumnosServicio.listar(idCurso).subscribe({
      next: (lista) => this.alumnos.set(lista),
      error: () => this.alumnos.set([]),
    });
  }

  cargar(): void {
    this.cargando.set(true);
    const id = this.cursoId();
    forkJoin({ cursos: this.cursosServicio.listar(), notas: id ? this.servicio.listar(undefined, id) : of([] as Nota[]) }).subscribe({
      next: ({ cursos, notas }) => {
          this.cursos.set(cursos);
          this.notas.set(notas);
          this.cargando.set(false);
          this.error.set('');
          this.cargarAlumnos(id);
        },
      error: (err: unknown) => { this.cargando.set(false); this.error.set(mensajeError(err)); },
    });
  }
}
