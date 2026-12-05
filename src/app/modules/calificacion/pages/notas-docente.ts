import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { ComboBuscable, OpcionCombo } from '../../../shared/ui/combo-buscable';
import { Alumno } from '../../alumno/models/alumno.model';
import { Curso } from '../../curso/models/curso.model';
import { Nota } from '../models/nota.model';
import { AlumnoService } from '../../alumno/services/alumno.service';
import { CalificacionService } from '../services/calificacion.service';
import { CursoService } from '../../curso/services/curso.service';
import { avisarError, avisarOk, confirmar } from '../../../shared/ui/avisos';
import { fechaCorta } from '../../../shared/utils/fecha';
import { mensajeError } from '../../../shared/exception/mensaje-error';
import { Paginacion } from '../../../shared/ui/paginacion/paginacion';
import { PaginarPipe } from '../../../shared/pipes/paginar.pipe';
import { ResaltarNotaDirective } from '../directives/resaltar-nota.directive';
import { ResultadoNotaPipe } from '../pipes/resultado-nota.pipe';
import { PONDERACIONES, promedioFinal } from '../utils/promedio';
import { coincide } from '../../../shared/utils/texto';
import { Buscador } from '../../../shared/ui/buscador';
import { RUTAS } from '../../../shared/routing/rutas';
import { ModalRegistro } from '../../../shared/ui/modal-registro';

@Component({
  selector: 'app-notas-docente',
  imports: [ModalRegistro, Buscador, ComboBuscable, DecimalPipe, FormsModule, ReactiveFormsModule, RouterLink, PaginarPipe, Paginacion, ResultadoNotaPipe, ResaltarNotaDirective],
  templateUrl: './notas-docente.html',
})
export class NotasDocente {
  readonly rutas = RUTAS;
  private readonly servicio = inject(CalificacionService);
  private readonly cursosServicio = inject(CursoService);
  private readonly alumnosServicio = inject(AlumnoService);
  private readonly route = inject(ActivatedRoute);
  private readonly dialogo = viewChild(ModalRegistro);
  readonly porPagina = 8;
  readonly fecha = fechaCorta;
  readonly cursos = signal<Curso[]>([]);
  readonly alumnos = signal<Alumno[]>([]);
  readonly notas = signal<Nota[]>([]);
  readonly cursoId = signal<number | null>(null);
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly errorForm = signal('');
  readonly guardando = signal(false);
  readonly busqueda = signal('');
  readonly pagina = signal(1);
  readonly editando = signal<Nota | null>(null);
  readonly cursoActual = computed(() => this.cursos().find((curso) => curso.idCurso === this.cursoId()) ?? null);
  readonly columnas = [0, 1, 2];
  readonly pesos = PONDERACIONES;
  readonly posicion = signal(1);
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
  readonly opcionesCursos = computed<OpcionCombo[]>(() =>
    this.cursos().map((c) => ({ valor: c.idCurso, etiqueta: `${c.nombre} · ${c.nombreSeccion}` })));
  readonly opcionesAlumnos = computed<OpcionCombo[]>(() =>
    this.alumnos().map((a) => ({ valor: a.idAlumno, etiqueta: `${a.codigo} · ${a.apellido}, ${a.nombre} · DNI ${a.dni}` })));
  readonly form = new FormGroup({
    idCurso: new FormControl<number | null>(null, Validators.required),
    idAlumno: new FormControl<number | null>(null, [Validators.required, Validators.min(1)]),
    nombreEvaluacion: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(100)] }),
    calificacion: new FormControl<number | null>(null, [Validators.required, Validators.min(0), Validators.max(20)]),
    ponderacion: new FormControl<number | null>({ value: null, disabled: true }),
  });

  constructor() {
    this.form.controls.idCurso.valueChanges.subscribe((id) => this.cargarAlumnos(id));
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      this.cursoId.set(id ? Number(id) : null);
      this.cargar();
    });
  }

  buscar(texto: string): void { this.busqueda.set(texto); this.pagina.set(1); }
  elegirCurso(evento: Event): void { this.cursoId.set(Number((evento.target as HTMLSelectElement).value) || null); this.pagina.set(1); }
  cerrar(): void { this.dialogo()?.cerrar(); }

  abrirNuevo(idAlumno: number | null = null): void {
    this.editando.set(null); this.errorForm.set('');
    const registradas = idAlumno ? this.notas().filter((nota) => nota.idAlumno === idAlumno).length : 0;
    this.posicion.set(registradas + 1);
    this.form.reset({ idCurso: this.cursoId(), idAlumno, nombreEvaluacion: '', calificacion: null, ponderacion: PONDERACIONES[registradas] ?? null });
    this.form.controls.idCurso.disable();
    if (idAlumno) this.form.controls.idAlumno.disable(); else this.form.controls.idAlumno.enable();
    this.dialogo()?.abrir();
  }

  abrirEdicion(nota: Nota): void {
    this.editando.set(nota); this.errorForm.set('');
    this.posicion.set(this.notas().filter((x) => x.idAlumno === nota.idAlumno).sort((a, b) => a.idNota - b.idNota).findIndex((x) => x.idNota === nota.idNota) + 1);
    this.form.reset({ idCurso: nota.idCurso, idAlumno: nota.idAlumno, nombreEvaluacion: nota.nombreEvaluacion, calificacion: Number(nota.calificacion), ponderacion: Number(nota.ponderacion) });
    this.form.controls.idCurso.disable();
    this.form.controls.idAlumno.disable();
    this.dialogo()?.abrir();
  }

  guardar(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const valor = this.form.getRawValue();
    const actual = this.editando();
    const datos = { nombreEvaluacion: valor.nombreEvaluacion.trim(), calificacion: Number(valor.calificacion), ponderacion: Number(valor.ponderacion) };
    this.guardando.set(true);
    const peticion = actual
      ? this.servicio.actualizar(actual.idNota, datos)
      : this.servicio.crear({ ...datos, idCurso: Number(valor.idCurso), idAlumno: Number(valor.idAlumno) });
    peticion.subscribe({
      next: () => { this.guardando.set(false); this.cerrar(); avisarOk(actual ? 'Calificación actualizada' : 'Calificación registrada'); this.cargar(); },
      error: (err: unknown) => { this.guardando.set(false); this.errorForm.set(mensajeError(err)); },
    });
  }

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

  private cargar(): void {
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

