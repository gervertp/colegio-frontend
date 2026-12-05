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
import { Curso } from '../../../curso/models/curso.model';
import { Nota } from '../../models/nota.model';
import { CalificacionService } from '../../services/calificacion.service';
import { PONDERACIONES } from '../../utils/promedio';

/** Ventana para registrar o editar una calificación. */
@Component({
  selector: 'app-nota-form',
  imports: [Alerta, Campo, PieModal, ModalRegistro, ComboBuscable, ReactiveFormsModule],
  templateUrl: './nota-form.html',
})
export class NotaForm {
  private readonly servicio = inject(CalificacionService);
  private readonly dialogo = viewChild(ModalRegistro);
  readonly cursos = input<Curso[]>([]);
  readonly alumnos = input<Alumno[]>([]);
  readonly notas = input<Nota[]>([]);
  readonly idCurso = input<number | null>(null);
  readonly guardado = output<void>();
  readonly errorForm = signal('');
  readonly guardando = signal(false);
  readonly editando = signal<Nota | null>(null);
  readonly posicion = signal(1);
  readonly opcionesCursos = computed<OpcionCombo[]>(() => this.cursos().map((c) => ({ valor: c.idCurso, etiqueta: `${c.nombre} · ${c.nombreSeccion}` })));
  readonly opcionesAlumnos = computed<OpcionCombo[]>(() =>
    this.alumnos().map((a) => ({ valor: a.idAlumno, etiqueta: `${a.codigo} · ${a.apellido}, ${a.nombre} · DNI ${a.dni}` })));
  readonly form = new FormGroup({
    idCurso: new FormControl<number | null>(null, Validators.required),
    idAlumno: new FormControl<number | null>(null, [Validators.required, Validators.min(1)]),
    nombreEvaluacion: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(100)] }),
    calificacion: new FormControl<number | null>(null, [Validators.required, Validators.min(0), Validators.max(20)]),
    ponderacion: new FormControl<number | null>({ value: null, disabled: true }),
  });

  cerrar(): void { this.dialogo()?.cerrar(); }

  abrirNuevo(idAlumno: number | null = null): void {
    this.editando.set(null); this.errorForm.set('');
    const registradas = idAlumno ? this.notas().filter((nota) => nota.idAlumno === idAlumno).length : 0;
    this.posicion.set(registradas + 1);
    this.form.reset({ idCurso: this.idCurso(), idAlumno, nombreEvaluacion: '', calificacion: null, ponderacion: PONDERACIONES[registradas] ?? null });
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
      next: () => { this.guardando.set(false); this.cerrar(); avisarOk(actual ? 'Calificación actualizada' : 'Calificación registrada'); this.guardado.emit(); },
      error: (err: unknown) => { this.guardando.set(false); this.errorForm.set(mensajeError(err)); },
    });
  }
}
