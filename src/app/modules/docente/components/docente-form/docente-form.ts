import { Component, computed, inject, input, output, signal, viewChild } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { controlesCuenta } from '../../../usuario/forms/controles-cuenta';
import { Alerta } from '../../../../shared/ui/alerta/alerta';
import { Campo } from '../../../../shared/ui/campo/campo';
import { Boton } from '../../../../shared/ui/boton/boton';
import { mensajeError } from '../../../../shared/exception/mensaje-error';
import { avisarOk } from '../../../../shared/ui/avisos';
import { ComboBuscable, OpcionCombo } from '../../../../shared/ui/combo-buscable/combo-buscable';
import { ModalRegistro } from '../../../../shared/ui/modal-registro/modal-registro';
import { Pasos } from '../../../../shared/ui/pasos/pasos';
import { vacioANulo } from '../../../../shared/utils/texto';
import { CuentaForm } from '../../../usuario/components/cuenta-form/cuenta-form';
import { Usuario } from '../../../usuario/models/usuario.model';
import { Docente } from '../../models/docente.model';
import { DocenteService } from '../../services/docente.service';

/** Ventana de registro y edición de un docente, en dos pasos: datos y cuenta. */
@Component({
  selector: 'app-docente-form',
  imports: [Alerta, Campo, Boton, ModalRegistro, ComboBuscable, CuentaForm, Pasos, ReactiveFormsModule],
  templateUrl: './docente-form.html',
})
export class DocenteForm {
  private readonly servicio = inject(DocenteService);
  private readonly dialogo = viewChild(ModalRegistro);
  readonly disponibles = input<Usuario[]>([]);
  readonly guardado = output<void>();
  readonly vincular = signal(false);
  readonly paso = signal(1);
  readonly titulos = ['Datos personales', 'Cuenta de usuario'];
  readonly errorForm = signal('');
  readonly guardando = signal(false);
  readonly editando = signal<Docente | null>(null);
  readonly unPaso = computed(() => this.vincular() && !this.editando());
  readonly opcionesCuentas = computed<OpcionCombo[]>(() =>
    this.disponibles().map((u) => ({ valor: u.idUsuario, etiqueta: `${u.apellido}, ${u.nombre} · ${u.dni} · ${u.email}` })));
  readonly form = new FormGroup({
    usuario: new FormGroup(controlesCuenta()),
    idUsuario: new FormControl<number | null>(null, Validators.required),
    especialidad: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(150)] }),
    gradoAcademico: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(100)] }),
    telefono: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(20), Validators.pattern(/^[0-9+() -]*$/)] }),
  });

  cerrar(): void { if (!this.guardando()) this.dialogo()?.cerrar(); }

  abrirNuevo(): void {
    this.editando.set(null);
    this.errorForm.set('');
    this.form.reset({ idUsuario: null, especialidad: '', gradoAcademico: '', telefono: '' });
    this.vincular.set(false);
    this.paso.set(1);
    this.configurarCuenta();
    this.dialogo()?.abrir();
  }

  abrirEdicion(docente: Docente): void {
    this.editando.set(docente);
    this.errorForm.set('');
    this.form.reset({
      usuario: { dni: docente.dni, nombre: docente.nombre, apellido: docente.apellido, email: docente.email, password: '' },
      idUsuario: docente.idUsuario,
      especialidad: docente.especialidad ?? '',
      gradoAcademico: docente.gradoAcademico ?? '',
      telefono: docente.telefono ?? '',
    });
    this.vincular.set(false);
    this.paso.set(1);
    this.configurarCuenta();
    this.dialogo()?.abrir();
  }

  cambiarVinculo(evento: Event): void {
    this.vincular.set((evento.target as HTMLInputElement).checked);
    this.paso.set(1);
    this.errorForm.set('');
    this.configurarCuenta();
  }

  private configurarCuenta(): void {
    const existente = this.vincular() && !this.editando();
    const cuenta = this.form.controls.usuario;
    if (existente) {
      cuenta.disable();
      this.form.controls.idUsuario.enable();
    } else {
      cuenta.enable();
      this.form.controls.idUsuario.disable();
    }
    const password = cuenta.controls.password;
    if (this.editando() || existente) password.removeValidators(Validators.required);
    else password.addValidators(Validators.required);
    password.updateValueAndValidity();
  }

  siguiente(): void {
    const cuenta = this.form.controls.usuario.controls;
    const controles = [cuenta.dni, cuenta.nombre, cuenta.apellido, ...['especialidad','gradoAcademico','telefono'].map((k) => (this.form.controls as Record<string, AbstractControl>)[k])];
    if (controles.some((c) => c.invalid)) {
      controles.forEach((c) => c.markAsTouched());
      return;
    }
    this.errorForm.set('');
    this.paso.set(2);
  }

  guardar(): void {
    if (this.guardando()) return;
    if (!this.unPaso() && this.paso() === 1) {
      this.siguiente();
      return;
    }
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const valor = this.form.getRawValue();
    const perfil = {
      especialidad: vacioANulo(valor.especialidad),
      gradoAcademico: vacioANulo(valor.gradoAcademico),
      telefono: vacioANulo(valor.telefono),
    };
    const actual = this.editando();
    this.guardando.set(true);
    this.errorForm.set('');
    const usuario = { ...valor.usuario, dni: valor.usuario.dni.trim(), nombre: valor.usuario.nombre.trim(),
      apellido: valor.usuario.apellido.trim(), email: valor.usuario.email.trim().toLowerCase(),
      password: valor.usuario.password || null };
    const peticion = actual
      ? this.servicio.editarCompleto(actual.idDocente, { usuario, ficha: perfil })
      : this.vincular()
        ? this.servicio.crear({ idUsuario: Number(valor.idUsuario), ...perfil })
        : this.servicio.registrar({ usuario, ficha: perfil });
    peticion.subscribe({
      next: () => { this.guardando.set(false); this.cerrar(); avisarOk(actual ? 'Docente actualizado' : 'Docente registrado'); this.guardado.emit(); },
      error: (err: unknown) => { this.guardando.set(false); this.errorForm.set(mensajeError(err)); },
    });
  }
}
