import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Alumno, Matricula, Seccion } from '../../../modelos/entidades';
import { AlumnoService } from '../../../servicios/alumno.service';
import { MatriculaService } from '../../../servicios/matricula.service';
import { SeccionService } from '../../../servicios/seccion.service';
import { avisarError, avisarOk, confirmar } from '../../../shared/avisos';
import { fechaCorta } from '../../../shared/fecha';
import { mensajeError } from '../../../shared/mensaje-error';
import { Paginacion } from '../../../shared/paginacion/paginacion';
import { PaginarPipe } from '../../../shared/paginar.pipe';
import { coincide } from '../../../shared/texto';

@Component({
  selector: 'app-matriculas',
  imports: [FormsModule, ReactiveFormsModule, PaginarPipe, Paginacion],
  templateUrl: './matriculas.html',
})
export class Matriculas {
  private readonly servicio = inject(MatriculaService);
  private readonly alumnosServicio = inject(AlumnoService);
  private readonly seccionesServicio = inject(SeccionService);
  private readonly dialogo = viewChild<ElementRef<HTMLDialogElement>>('dialogo');
  readonly porPagina = 8;
  readonly fecha = fechaCorta;
  readonly registros = signal<Matricula[]>([]);
  readonly alumnos = signal<Alumno[]>([]);
  readonly secciones = signal<Seccion[]>([]);
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly errorForm = signal('');
  readonly guardando = signal(false);
  readonly busqueda = signal('');
  readonly pagina = signal(1);
  readonly seccionId = signal<number | null>(null);
  readonly alumnosActivos = computed(() => this.alumnos().filter((alumno) => alumno.estado));
  readonly seccionesActivas = computed(() => this.secciones().filter((seccion) => seccion.estado));
  readonly seccionActual = computed(() => this.secciones().find((seccion) => seccion.idSeccion === this.seccionId()) ?? null);
  readonly grupos = computed(() => {
    const visibles = this.secciones().filter((seccion) => coincide([seccion.nombreSeccion, seccion.nivel, seccion.periodoAcademico], this.busqueda()));
    return (['PRIMARIA', 'SECUNDARIA'] as const)
      .map((nivel) => ({
        nivel,
        titulo: nivel === 'PRIMARIA' ? 'Primaria' : 'Secundaria',
        secciones: visibles.filter((seccion) => seccion.nivel === nivel).sort((a, b) => a.nombreSeccion.localeCompare(b.nombreSeccion, 'es')),
      }))
      .filter((grupo) => grupo.secciones.length > 0);
  });
  readonly deLaSeccion = computed(() => {
    const id = this.seccionId();
    return this.registros()
      .filter((item) => item.idSeccion === id && coincide([item.codigo, item.nombre, item.apellido, item.dni], this.busqueda()))
      .sort((a, b) => `${a.apellido} ${a.nombre}`.localeCompare(`${b.apellido} ${b.nombre}`, 'es'));
  });
  readonly paginaVisible = computed(() => Math.min(this.pagina(), Math.max(1, Math.ceil(this.deLaSeccion().length / this.porPagina))));
  readonly form = new FormGroup({
    idAlumno: new FormControl<number | null>(null, Validators.required),
    idSeccion: new FormControl<number | null>(null, Validators.required),
  });

  constructor() { this.cargar(); }
  buscar(evento: Event): void { this.busqueda.set((evento.target as HTMLInputElement).value); this.pagina.set(1); }
  cerrar(): void { this.dialogo()?.nativeElement.close(); }
  elegir(id: number): void { this.seccionId.set(id); this.busqueda.set(''); this.pagina.set(1); }
  volver(): void { this.seccionId.set(null); this.busqueda.set(''); this.pagina.set(1); }
  cantidad(id: number): number { return this.registros().filter((item) => item.idSeccion === id).length; }
  nivelTexto(nivel: string): string { return nivel === 'PRIMARIA' ? 'Primaria' : 'Secundaria'; }
  abrirNuevo(): void { this.errorForm.set(''); this.form.reset({ idAlumno: null, idSeccion: this.seccionId() }); this.dialogo()?.nativeElement.showModal(); }

  guardar(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const valor = this.form.getRawValue();
    this.guardando.set(true);
    this.servicio.crear(Number(valor.idAlumno), Number(valor.idSeccion)).subscribe({
      next: () => { this.guardando.set(false); this.cerrar(); avisarOk('Matrícula registrada'); this.cargar(); },
      error: (err: unknown) => { this.guardando.set(false); this.errorForm.set(mensajeError(err)); },
    });
  }

  async baja(item: Matricula): Promise<void> {
    const ok = await confirmar('Dar de baja', 'La matrícula inactiva libera el cupo de la sección.');
    if (!ok) return;
    this.servicio.eliminar(item.idMatricula).subscribe({
      next: () => { avisarOk('Matrícula dada de baja'); this.cargar(); },
      error: (err: unknown) => avisarError(mensajeError(err)),
    });
  }

  reactivar(item: Matricula): void {
    this.servicio.actualizar(item.idMatricula, true).subscribe({
      next: () => { avisarOk('Matrícula reactivada'); this.cargar(); },
      error: (err: unknown) => avisarError(mensajeError(err)),
    });
  }

  private cargar(): void {
    this.cargando.set(true);
    forkJoin({ matriculas: this.servicio.listar(), alumnos: this.alumnosServicio.listar(), secciones: this.seccionesServicio.listar() }).subscribe({
      next: ({ matriculas, alumnos, secciones }) => {
        this.registros.set(matriculas); this.alumnos.set(alumnos); this.secciones.set(secciones); this.cargando.set(false); this.error.set('');
      },
      error: (err: unknown) => { this.cargando.set(false); this.error.set(mensajeError(err)); },
    });
  }
}
