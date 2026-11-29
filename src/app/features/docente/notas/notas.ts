import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Alumno, Curso, Nota, Promedio } from '../../../modelos/entidades';
import { AlumnoService } from '../../../servicios/alumno.service';
import { CalificacionService } from '../../../servicios/calificacion.service';
import { CursoService } from '../../../servicios/curso.service';
import { avisarError, avisarOk, confirmar } from '../../../shared/avisos';
import { fechaCorta } from '../../../shared/fecha';
import { mensajeError } from '../../../shared/mensaje-error';
import { Paginacion } from '../../../shared/paginacion/paginacion';
import { PaginarPipe } from '../../../shared/paginar.pipe';
import { ResaltarNotaDirective } from '../../../shared/resaltar-nota.directive';
import { ResultadoNotaPipe } from '../../../shared/resultado-nota.pipe';
import { coincide } from '../../../shared/texto';

@Component({
  selector: 'app-notas-docente',
  imports: [FormsModule, ReactiveFormsModule, RouterLink, PaginarPipe, Paginacion, ResultadoNotaPipe, ResaltarNotaDirective],
  templateUrl: './notas.html',
})
export class NotasDocente {
  private readonly servicio = inject(CalificacionService);
  private readonly cursosServicio = inject(CursoService);
  private readonly alumnosServicio = inject(AlumnoService);
  private readonly route = inject(ActivatedRoute);
  private readonly dialogo = viewChild<ElementRef<HTMLDialogElement>>('dialogo');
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
  readonly promedio = signal<Promedio | null>(null);
  readonly cursoActual = computed(() => this.cursos().find((curso) => curso.idCurso === this.cursoId()) ?? null);
  readonly filtradas = computed(() => {
    const id = this.cursoId();
    return this.notas().filter((nota) => (id == null || nota.idCurso === id) && coincide([nota.codigo, nota.nombre, nota.apellido, nota.dni, nota.nombreEvaluacion, nota.nombreCurso], this.busqueda()));
  });
  readonly paginaVisible = computed(() => Math.min(this.pagina(), Math.max(1, Math.ceil(this.filtradas().length / this.porPagina))));
  readonly form = new FormGroup({
    idCurso: new FormControl<number | null>(null, Validators.required),
    idAlumno: new FormControl<number | null>(null, [Validators.required, Validators.min(1)]),
    nombreEvaluacion: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(100)] }),
    calificacion: new FormControl<number | null>(null, [Validators.required, Validators.min(0), Validators.max(20)]),
    ponderacion: new FormControl<number | null>(null, [Validators.required, Validators.min(0), Validators.max(100)]),
  });

  constructor() {
    this.form.controls.idCurso.valueChanges.subscribe((id) => this.cargarAlumnos(id));
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      this.cursoId.set(id ? Number(id) : null);
      this.cargar();
    });
  }

  buscar(evento: Event): void { this.busqueda.set((evento.target as HTMLInputElement).value); this.pagina.set(1); }
  elegirCurso(evento: Event): void { this.cursoId.set(Number((evento.target as HTMLSelectElement).value) || null); this.pagina.set(1); this.promedio.set(null); }
  cerrar(): void { this.dialogo()?.nativeElement.close(); }

  abrirNuevo(): void {
    this.editando.set(null); this.errorForm.set('');
    this.form.reset({ idCurso: this.cursoId(), idAlumno: null, nombreEvaluacion: '', calificacion: null, ponderacion: null });
    this.form.controls.idCurso.enable();
    this.form.controls.idAlumno.enable();
    this.dialogo()?.nativeElement.showModal();
  }

  abrirEdicion(nota: Nota): void {
    this.editando.set(nota); this.errorForm.set('');
    this.form.reset({ idCurso: nota.idCurso, idAlumno: nota.idAlumno, nombreEvaluacion: nota.nombreEvaluacion, calificacion: Number(nota.calificacion), ponderacion: Number(nota.ponderacion) });
    this.form.controls.idCurso.disable();
    this.form.controls.idAlumno.disable();
    this.dialogo()?.nativeElement.showModal();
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

  consultarPromedio(): void {
    const valor = this.form.getRawValue();
    const idCurso = Number(valor.idCurso);
    const idAlumno = Number(valor.idAlumno);
    if (!idCurso || !idAlumno) return;
    this.servicio.promedio(idAlumno, idCurso).subscribe({
      next: (promedio) => this.promedio.set(promedio),
      error: (err: unknown) => this.errorForm.set(mensajeError(err)),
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
    forkJoin({ cursos: this.cursosServicio.listar(), notas: this.servicio.listar(undefined, id ?? undefined) }).subscribe({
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
