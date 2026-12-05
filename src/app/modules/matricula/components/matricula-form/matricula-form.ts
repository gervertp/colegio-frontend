import { Component, computed, inject, input, output, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Alerta } from '../../../../shared/ui/alerta/alerta';
import { Campo } from '../../../../shared/ui/campo/campo';
import { PieModal } from '../../../../shared/ui/pie-modal/pie-modal';
import { mensajeError } from '../../../../shared/exception/mensaje-error';
import { avisarOk } from '../../../../shared/ui/avisos';
import { ComboBuscable, OpcionCombo } from '../../../../shared/ui/combo-buscable/combo-buscable';
import { ModalRegistro } from '../../../../shared/ui/modal-registro/modal-registro';
import { Alumno } from '../../../alumno/models/alumno.model';
import { Seccion } from '../../../seccion/models/seccion.model';
import { nivelTexto } from '../../../seccion/utils/nivel-texto';
import { MatriculaService } from '../../services/matricula.service';

/** Ventana para matricular un alumno en una sección. */
@Component({
  selector: 'app-matricula-form',
  imports: [Alerta, Campo, PieModal, ModalRegistro, ComboBuscable, ReactiveFormsModule],
  templateUrl: './matricula-form.html',
})
export class MatriculaForm {
  private readonly servicio = inject(MatriculaService);
  private readonly dialogo = viewChild(ModalRegistro);
  /** Alumnos que todavía pueden matricularse en el periodo. */
  readonly alumnos = input<Alumno[]>([]);
  readonly secciones = input<Seccion[]>([]);
  readonly guardado = output<void>();
  readonly errorForm = signal('');
  readonly guardando = signal(false);
  readonly opcionesAlumnos = computed<OpcionCombo[]>(() =>
    this.alumnos().map((a) => ({ valor: a.idAlumno, etiqueta: `${a.codigo} · ${a.apellido}, ${a.nombre} · DNI ${a.dni}` })));
  readonly opcionesSecciones = computed<OpcionCombo[]>(() =>
    this.secciones().filter((s) => s.estado).map((s) => ({ valor: s.idSeccion, etiqueta: `${nivelTexto(s.nivel)} · ${s.nombreSeccion} · ${s.periodoAcademico}` })));
  readonly form = new FormGroup({
    idAlumno: new FormControl<number | null>(null, Validators.required),
    idSeccion: new FormControl<number | null>(null, Validators.required),
  });

  cerrar(): void { this.dialogo()?.cerrar(); }
  abrirNuevo(idSeccion: number | null = null): void { this.errorForm.set(''); this.form.reset({ idAlumno: null, idSeccion }); this.dialogo()?.abrir(); }

  guardar(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const valor = this.form.getRawValue();
    this.guardando.set(true);
    this.servicio.crear(Number(valor.idAlumno), Number(valor.idSeccion)).subscribe({
      next: () => { this.guardando.set(false); this.cerrar(); avisarOk('Matrícula registrada'); this.guardado.emit(); },
      error: (err: unknown) => { this.guardando.set(false); this.errorForm.set(mensajeError(err)); },
    });
  }
}
