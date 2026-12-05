import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ComboBuscable, OpcionCombo } from '../../../shared/ui/combo-buscable';
import { Alumno } from '../../alumno/models/alumno.model';
import { Matricula } from '../models/matricula.model';
import { Seccion } from '../../seccion/models/seccion.model';
import { AlumnoService } from '../../alumno/services/alumno.service';
import { MatriculaService } from '../services/matricula.service';
import { SeccionService } from '../../seccion/services/seccion.service';
import { avisarError, avisarOk, confirmar } from '../../../shared/ui/avisos';
import { fechaCorta } from '../../../shared/utils/fecha';
import { mensajeError } from '../../../shared/exception/mensaje-error';
import { Paginacion } from '../../../shared/ui/paginacion/paginacion';
import { PaginarPipe } from '../../../shared/pipes/paginar.pipe';
import { navegarPorGrado } from '../../seccion/utils/navegar-por-grado';
import { coincide } from '../../../shared/utils/texto';
import { Buscador } from '../../../shared/ui/buscador';
import { ModalRegistro } from '../../../shared/ui/modal-registro';

@Component({
  selector: 'app-matriculas',
  imports: [ModalRegistro, Buscador, ComboBuscable, FormsModule, ReactiveFormsModule, PaginarPipe, Paginacion],
  templateUrl: './matriculas.html',
})
export class Matriculas {
  private readonly servicio = inject(MatriculaService);
  private readonly alumnosServicio = inject(AlumnoService);
  private readonly seccionesServicio = inject(SeccionService);
  private readonly dialogo = viewChild(ModalRegistro);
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
  /** Alumnos activos que aún no tienen una matrícula activa en el periodo de la sección elegida. */
  readonly alumnosActivos = computed(() => {
    const periodo = this.seccionActual()?.periodoAcademico;
    const ocupados = new Set(
      this.registros().filter((m) => m.estado && (!periodo || m.periodoAcademico === periodo)).map((m) => m.idAlumno),
    );
    return this.alumnos().filter((alumno) => alumno.estado && !ocupados.has(alumno.idAlumno));
  });
  readonly seccionesActivas = computed(() => this.secciones().filter((seccion) => seccion.estado));
  readonly seccionActual = computed(() => this.secciones().find((seccion) => seccion.idSeccion === this.seccionId()) ?? null);
  readonly nav = navegarPorGrado(() => this.secciones(), () => this.busqueda());
  readonly deLaSeccion = computed(() => {
    const id = this.seccionId();
    return this.registros()
      .filter((item) => item.idSeccion === id && coincide([item.codigo, item.nombre, item.apellido, item.dni], this.busqueda()))
      .sort((a, b) => b.idMatricula - a.idMatricula);
  });
  readonly paginaVisible = computed(() => Math.min(this.pagina(), Math.max(1, Math.ceil(this.deLaSeccion().length / this.porPagina))));
  readonly opcionesAlumnos = computed<OpcionCombo[]>(() =>
    this.alumnosActivos().map((a) => ({ valor: a.idAlumno, etiqueta: `${a.codigo} · ${a.apellido}, ${a.nombre} · DNI ${a.dni}` })));
  readonly opcionesSecciones = computed<OpcionCombo[]>(() =>
    this.seccionesActivas().map((s) => ({ valor: s.idSeccion, etiqueta: `${this.nivelTexto(s.nivel)} · ${s.nombreSeccion} · ${s.periodoAcademico}` })));
  readonly form = new FormGroup({
    idAlumno: new FormControl<number | null>(null, Validators.required),
    idSeccion: new FormControl<number | null>(null, Validators.required),
  });

  constructor() { this.cargar(); }
  buscar(texto: string): void { this.busqueda.set(texto); this.pagina.set(1); }
  cerrar(): void { this.dialogo()?.cerrar(); }
  elegir(id: number): void { this.seccionId.set(id); this.busqueda.set(''); this.pagina.set(1); }
  volver(): void {
    if (this.seccionId() !== null) this.seccionId.set(null);
    else this.nav.salirDelGrado();
    this.busqueda.set(''); this.pagina.set(1);
  }
  verGrado(nivel: 'PRIMARIA' | 'SECUNDARIA', titulo: string): void { this.nav.verGrado(nivel, titulo); this.busqueda.set(''); }
  cantidad(id: number): number { return this.registros().filter((item) => item.idSeccion === id).length; }
  nivelTexto(nivel: string): string { return nivel === 'PRIMARIA' ? 'Primaria' : 'Secundaria'; }
  abrirNuevo(): void { this.errorForm.set(''); this.form.reset({ idAlumno: null, idSeccion: this.seccionId() }); this.dialogo()?.abrir(); }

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
