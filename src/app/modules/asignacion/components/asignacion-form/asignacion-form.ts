import { Component, computed, inject, input, output, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Alerta } from '../../../../shared/ui/alerta/alerta';
import { Campo } from '../../../../shared/ui/campo/campo';
import { PieModal } from '../../../../shared/ui/pie-modal/pie-modal';
import { mensajeError } from '../../../../shared/exception/mensaje-error';
import { avisarOk } from '../../../../shared/ui/avisos';
import { ComboBuscable, OpcionCombo } from '../../../../shared/ui/combo-buscable/combo-buscable';
import { ModalRegistro } from '../../../../shared/ui/modal-registro/modal-registro';
import { Curso } from '../../../curso/models/curso.model';
import { Docente } from '../../../docente/models/docente.model';
import { AsignacionService } from '../../services/asignacion.service';

/** Ventana para asignar un docente a un curso. */
@Component({
  selector: 'app-asignacion-form',
  imports: [Alerta, Campo, PieModal, ModalRegistro, ComboBuscable, ReactiveFormsModule],
  templateUrl: './asignacion-form.html',
})
export class AsignacionForm {
  private readonly servicio = inject(AsignacionService);
  private readonly dialogo = viewChild(ModalRegistro);
  readonly docentes = input<Docente[]>([]);
  /** Cursos activos de la sección elegida. */
  readonly cursos = input<Curso[]>([]);
  readonly guardado = output<void>();
  readonly errorForm = signal('');
  readonly guardando = signal(false);
  readonly opcionesDocentes = computed<OpcionCombo[]>(() =>
    this.docentes().filter((d) => d.estado).map((d) => ({ valor: d.idDocente, etiqueta: `${d.codigo} · ${d.apellido}, ${d.nombre}` })));
  readonly opcionesCursos = computed<OpcionCombo[]>(() => this.cursos().map((c) => ({ valor: c.idCurso, etiqueta: c.nombre })));
  readonly form = new FormGroup({
    idDocente: new FormControl<number | null>(null, Validators.required),
    idCurso: new FormControl<number | null>(null, Validators.required),
  });

  cerrar(): void { this.dialogo()?.cerrar(); }
  abrirNuevo(): void { this.errorForm.set(''); this.form.reset({ idDocente: null, idCurso: null }); this.dialogo()?.abrir(); }

  guardar(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const valor = this.form.getRawValue();
    this.guardando.set(true);
    this.servicio.crear(Number(valor.idDocente), Number(valor.idCurso)).subscribe({
      next: () => { this.guardando.set(false); this.cerrar(); avisarOk('Asignación registrada'); this.guardado.emit(); },
      error: (err: unknown) => { this.guardando.set(false); this.errorForm.set(mensajeError(err)); },
    });
  }
}
