import { Component, computed, inject, input, output, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Alerta } from '../../../../shared/ui/alerta/alerta';
import { Campo } from '../../../../shared/ui/campo/campo';
import { PieModal } from '../../../../shared/ui/pie-modal/pie-modal';
import { mensajeError } from '../../../../shared/exception/mensaje-error';
import { avisarOk } from '../../../../shared/ui/avisos';
import { ComboBuscable, OpcionCombo } from '../../../../shared/ui/combo-buscable/combo-buscable';
import { ModalRegistro } from '../../../../shared/ui/modal-registro/modal-registro';
import { vacioANulo } from '../../../../shared/utils/texto';
import { Seccion } from '../../../seccion/models/seccion.model';
import { nivelTexto } from '../../../seccion/utils/nivel-texto';
import { Curso } from '../../models/curso.model';
import { CursoService } from '../../services/curso.service';

/** Ventana de registro y edición de un curso. */
@Component({
  selector: 'app-curso-form',
  imports: [Alerta, Campo, PieModal, ModalRegistro, ComboBuscable, ReactiveFormsModule],
  templateUrl: './curso-form.html',
})
export class CursoForm {
  private readonly servicio = inject(CursoService);
  private readonly dialogo = viewChild(ModalRegistro);
  readonly secciones = input<Seccion[]>([]);
  readonly guardado = output<void>();
  readonly errorForm = signal('');
  readonly guardando = signal(false);
  readonly editando = signal<Curso | null>(null);
  readonly seccionesActivas = computed(() => this.secciones().filter((seccion) => seccion.estado));
  readonly opcionesSecciones = computed<OpcionCombo[]>(() => {
    const lista: OpcionCombo[] = this.seccionesActivas().map((s) => ({
      valor: s.idSeccion, etiqueta: `${nivelTexto(s.nivel)} · ${s.nombreSeccion} · ${s.periodoAcademico}`,
    }));
    const actual = this.editando();
    if (actual && (!actual.estado || !this.seccionesActivas().length)) {
      lista.push({ valor: actual.idSeccion, etiqueta: `${actual.nombreSeccion} · ${actual.periodoAcademico}` });
    }
    return lista;
  });
  readonly form = new FormGroup({
    idSeccion: new FormControl<number | null>(null, Validators.required),
    nombre: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(150)] }),
    descripcion: new FormControl('', { nonNullable: true }),
    estado: new FormControl(true, { nonNullable: true }),
  });

  cerrar(): void { this.dialogo()?.cerrar(); }

  abrirNuevo(idSeccion: number | null = null): void {
    this.editando.set(null); this.errorForm.set('');
    this.form.reset({ idSeccion, nombre: '', descripcion: '', estado: true });
    this.dialogo()?.abrir();
  }

  abrirEdicion(curso: Curso): void {
    this.editando.set(curso); this.errorForm.set('');
    this.form.reset({ idSeccion: curso.idSeccion, nombre: curso.nombre, descripcion: curso.descripcion ?? '', estado: curso.estado });
    this.dialogo()?.abrir();
  }

  guardar(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const valor = this.form.getRawValue();
    const datos = { idSeccion: Number(valor.idSeccion), nombre: valor.nombre.trim(), descripcion: vacioANulo(valor.descripcion) };
    const actual = this.editando();
    this.guardando.set(true);
    const peticion = actual ? this.servicio.actualizar(actual.idCurso, { ...datos, estado: valor.estado }) : this.servicio.crear(datos);
    peticion.subscribe({
      next: () => { this.guardando.set(false); this.cerrar(); avisarOk(actual ? 'Curso actualizado' : 'Curso registrado'); this.guardado.emit(); },
      error: (err: unknown) => { this.guardando.set(false); this.errorForm.set(mensajeError(err)); },
    });
  }
}
