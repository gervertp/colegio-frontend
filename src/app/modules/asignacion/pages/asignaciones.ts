import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ComboBuscable, OpcionCombo } from '../../../shared/ui/combo-buscable';
import { Asignacion } from '../models/asignacion.model';
import { Curso } from '../../curso/models/curso.model';
import { Docente } from '../../docente/models/docente.model';
import { Seccion } from '../../seccion/models/seccion.model';
import { AsignacionService } from '../services/asignacion.service';
import { CursoService } from '../../curso/services/curso.service';
import { DocenteService } from '../../docente/services/docente.service';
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
  selector: 'app-asignaciones',
  imports: [ModalRegistro, Buscador, ComboBuscable, FormsModule, ReactiveFormsModule, PaginarPipe, Paginacion],
  templateUrl: './asignaciones.html',
})
export class Asignaciones {
  private readonly servicio = inject(AsignacionService);
  private readonly docentesServicio = inject(DocenteService);
  private readonly cursosServicio = inject(CursoService);
  private readonly seccionesServicio = inject(SeccionService);
  private readonly dialogo = viewChild(ModalRegistro);
  readonly porPagina = 8;
  readonly fecha = fechaCorta;
  readonly registros = signal<Asignacion[]>([]);
  readonly docentes = signal<Docente[]>([]);
  readonly cursos = signal<Curso[]>([]);
  readonly secciones = signal<Seccion[]>([]);
  readonly seccionId = signal<number | null>(null);
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly errorForm = signal('');
  readonly guardando = signal(false);
  readonly busqueda = signal('');
  readonly pagina = signal(1);
  readonly docentesActivos = computed(() => this.docentes().filter((docente) => docente.estado));
  readonly cursosDeLaSeccion = computed(() => this.cursos().filter((curso) => curso.estado && curso.idSeccion === this.seccionId()));
  readonly seccionActual = computed(() => this.secciones().find((seccion) => seccion.idSeccion === this.seccionId()) ?? null);
  readonly nav = navegarPorGrado(() => this.secciones(), () => this.busqueda());
  readonly deLaSeccion = computed(() => {
    const id = this.seccionId();
    return this.registros()
      .filter((item) => item.idSeccion === id && coincide([item.codigo, item.dni, item.nombre, item.apellido, item.nombreCurso], this.busqueda()))
      .sort((a, b) => b.idAsignacion - a.idAsignacion);
  });
  readonly paginaVisible = computed(() => Math.min(this.pagina(), Math.max(1, Math.ceil(this.deLaSeccion().length / this.porPagina))));
  readonly opcionesDocentes = computed<OpcionCombo[]>(() =>
    this.docentesActivos().map((d) => ({ valor: d.idDocente, etiqueta: `${d.codigo} · ${d.apellido}, ${d.nombre}` })));
  readonly opcionesCursos = computed<OpcionCombo[]>(() =>
    this.cursosDeLaSeccion().map((c) => ({ valor: c.idCurso, etiqueta: c.nombre })));
  readonly form = new FormGroup({
    idDocente: new FormControl<number | null>(null, Validators.required),
    idCurso: new FormControl<number | null>(null, Validators.required),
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
  abrirNuevo(): void { this.errorForm.set(''); this.form.reset({ idDocente: null, idCurso: null }); this.dialogo()?.abrir(); }

  guardar(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const valor = this.form.getRawValue();
    this.guardando.set(true);
    this.servicio.crear(Number(valor.idDocente), Number(valor.idCurso)).subscribe({
      next: () => { this.guardando.set(false); this.cerrar(); avisarOk('Asignación registrada'); this.cargar(); },
      error: (err: unknown) => { this.guardando.set(false); this.errorForm.set(mensajeError(err)); },
    });
  }

  async baja(item: Asignacion): Promise<void> {
    const ok = await confirmar('Dar de baja', 'El docente dejará de figurar en ese curso.');
    if (!ok) return;
    this.servicio.eliminar(item.idAsignacion).subscribe({
      next: () => { avisarOk('Asignación dada de baja'); this.cargar(); },
      error: (err: unknown) => avisarError(mensajeError(err)),
    });
  }

  reactivar(item: Asignacion): void {
    this.servicio.actualizar(item.idAsignacion, true).subscribe({
      next: () => { avisarOk('Asignación reactivada'); this.cargar(); },
      error: (err: unknown) => avisarError(mensajeError(err)),
    });
  }

  private cargar(): void {
    this.cargando.set(true);
    forkJoin({
      asignaciones: this.servicio.listar(),
      docentes: this.docentesServicio.listar(),
      cursos: this.cursosServicio.listar(),
      secciones: this.seccionesServicio.listar(),
    }).subscribe({
      next: ({ asignaciones, docentes, cursos, secciones }) => {
        this.registros.set(asignaciones);
        this.docentes.set(docentes);
        this.cursos.set(cursos);
        this.secciones.set(secciones);
        this.cargando.set(false);
        this.error.set('');
      },
      error: (err: unknown) => { this.cargando.set(false); this.error.set(mensajeError(err)); },
    });
  }
}
