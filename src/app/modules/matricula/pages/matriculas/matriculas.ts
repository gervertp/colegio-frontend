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
import { Alumno } from '../../../alumno/models/alumno.model';
import { AlumnoService } from '../../../alumno/services/alumno.service';
import { MatriculaForm } from '../../components/matricula-form/matricula-form';
import { MatriculaTabla } from '../../components/matricula-tabla/matricula-tabla';
import { Matricula } from '../../models/matricula.model';
import { MatriculaService } from '../../services/matricula.service';

@Component({
  selector: 'app-matriculas',
  imports: [Encabezado, Alerta, Boton, Buscador, GradosLista, SeccionesSelector, MatriculaTabla, MatriculaForm],
  templateUrl: './matriculas.html',
})
export class Matriculas {
  private readonly servicio = inject(MatriculaService);
  private readonly alumnosServicio = inject(AlumnoService);
  private readonly seccionesServicio = inject(SeccionService);
  readonly nivelTexto = nivelTexto;
  readonly registros = signal<Matricula[]>([]);
  readonly alumnos = signal<Alumno[]>([]);
  readonly secciones = signal<Seccion[]>([]);
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly busqueda = signal('');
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
  readonly detalle = (seccion: Seccion) => `${this.cantidad(seccion.idSeccion)} matrículas · cupo ${seccion.capacidadMaxima}`;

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

  cargar(): void {
    this.cargando.set(true);
    forkJoin({ matriculas: this.servicio.listar(), alumnos: this.alumnosServicio.listar(), secciones: this.seccionesServicio.listar() }).subscribe({
      next: ({ matriculas, alumnos, secciones }) => {
        this.registros.set(matriculas); this.alumnos.set(alumnos); this.secciones.set(secciones); this.cargando.set(false); this.error.set('');
      },
      error: (err: unknown) => { this.cargando.set(false); this.error.set(mensajeError(err)); },
    });
  }
}
