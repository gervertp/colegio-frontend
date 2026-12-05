import { Component, computed, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { Encabezado } from '../../../../shared/ui/encabezado/encabezado';
import { Alerta } from '../../../../shared/ui/alerta/alerta';
import { Boton } from '../../../../shared/ui/boton/boton';
import { mensajeError } from '../../../../shared/exception/mensaje-error';
import { avisarError, avisarOk, confirmar } from '../../../../shared/ui/avisos';
import { Buscador } from '../../../../shared/ui/buscador/buscador';
import { coincide } from '../../../../shared/utils/texto';
import { GradosLista } from '../../../seccion/components/grados-lista/grados-lista';
import { SeccionesSelector } from '../../../seccion/components/secciones-selector/secciones-selector';
import { Seccion } from '../../../seccion/models/seccion.model';
import { SeccionService } from '../../../seccion/services/seccion.service';
import { navegarPorGrado } from '../../../seccion/utils/navegar-por-grado';
import { nivelTexto } from '../../../seccion/utils/nivel-texto';
import { Curso } from '../../../curso/models/curso.model';
import { CursoService } from '../../../curso/services/curso.service';
import { Docente } from '../../../docente/models/docente.model';
import { DocenteService } from '../../../docente/services/docente.service';
import { AsignacionForm } from '../../components/asignacion-form/asignacion-form';
import { AsignacionTabla } from '../../components/asignacion-tabla/asignacion-tabla';
import { Asignacion } from '../../models/asignacion.model';
import { AsignacionService } from '../../services/asignacion.service';

@Component({
  selector: 'app-asignaciones',
  imports: [Encabezado, Alerta, Boton, Buscador, GradosLista, SeccionesSelector, AsignacionTabla, AsignacionForm],
  templateUrl: './asignaciones.html',
})
export class Asignaciones {
  private readonly servicio = inject(AsignacionService);
  private readonly docentesServicio = inject(DocenteService);
  private readonly cursosServicio = inject(CursoService);
  private readonly seccionesServicio = inject(SeccionService);
  readonly nivelTexto = nivelTexto;
  readonly registros = signal<Asignacion[]>([]);
  readonly docentes = signal<Docente[]>([]);
  readonly cursos = signal<Curso[]>([]);
  readonly secciones = signal<Seccion[]>([]);
  readonly seccionId = signal<number | null>(null);
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly busqueda = signal('');
  readonly cursosDeLaSeccion = computed(() => this.cursos().filter((curso) => curso.estado && curso.idSeccion === this.seccionId()));
  readonly seccionActual = computed(() => this.secciones().find((seccion) => seccion.idSeccion === this.seccionId()) ?? null);
  readonly nav = navegarPorGrado(() => this.secciones(), () => this.busqueda());
  readonly deLaSeccion = computed(() => {
    const id = this.seccionId();
    return this.registros()
      .filter((item) => item.idSeccion === id && coincide([item.codigo, item.dni, item.nombre, item.apellido, item.nombreCurso], this.busqueda()))
      .sort((a, b) => b.idAsignacion - a.idAsignacion);
  });
  readonly detalle = (seccion: Seccion) => `${this.cantidad(seccion.idSeccion)} asignaciones`;

  constructor() { this.cargar(); }
  buscar(texto: string): void { this.busqueda.set(texto); }
  elegir(id: number): void { this.seccionId.set(id); this.busqueda.set(''); }
  volver(): void {
    if (this.seccionId() !== null) this.seccionId.set(null);
    else this.nav.salirDelGrado();
    this.busqueda.set('');
  }
  verGrado(nivel: 'PRIMARIA' | 'SECUNDARIA', titulo: string): void { this.nav.verGrado(nivel, titulo); this.busqueda.set(''); }
  cantidad(id: number): number { return this.registros().filter((item) => item.idSeccion === id).length; }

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

  cargar(): void {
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
