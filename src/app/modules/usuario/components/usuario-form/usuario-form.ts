import { Component, inject, output, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Alerta } from '../../../../shared/ui/alerta/alerta';
import { Campo } from '../../../../shared/ui/campo/campo';
import { PieModal } from '../../../../shared/ui/pie-modal/pie-modal';
import { mensajeError } from '../../../../shared/exception/mensaje-error';
import { avisarOk } from '../../../../shared/ui/avisos';
import { ModalRegistro } from '../../../../shared/ui/modal-registro/modal-registro';
import { Usuario } from '../../models/usuario.model';
import { UsuarioService } from '../../services/usuario.service';

/** Ventana para registrar un administrador o editar un usuario. */
@Component({
  selector: 'app-usuario-form',
  imports: [Alerta, Campo, PieModal, ModalRegistro, ReactiveFormsModule],
  templateUrl: './usuario-form.html',
})
export class UsuarioForm {
  private readonly servicio = inject(UsuarioService);
  private readonly dialogo = viewChild(ModalRegistro);
  readonly guardado = output<void>();
  readonly errorForm = signal('');
  readonly guardando = signal(false);
  readonly editando = signal<Usuario | null>(null);
  readonly form = new FormGroup({
    dni: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^\d{8}$/)] }),
    nombre: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(100)] }),
    apellido: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(100)] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email, Validators.maxLength(150)] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.minLength(8), Validators.maxLength(72)] }),
    nombreRol: new FormControl('ADMIN', { nonNullable: true, validators: [Validators.required] }),
    estado: new FormControl(true, { nonNullable: true }),
  });

  abrirNuevo(): void {
    this.editando.set(null);
    this.errorForm.set('');
    this.form.reset({ dni: '', nombre: '', apellido: '', email: '', password: '', nombreRol: 'ADMIN', estado: true });
    this.form.controls.password.addValidators(Validators.required);
    this.form.controls.password.updateValueAndValidity();
    this.dialogo()?.abrir();
  }

  abrirEdicion(usuario: Usuario): void {
    this.editando.set(usuario);
    this.errorForm.set('');
    this.form.reset({
      dni: usuario.dni,
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      email: usuario.email,
      password: '',
      nombreRol: usuario.nombreRol,
      estado: usuario.estado,
    });
    this.form.controls.password.removeValidators(Validators.required);
    this.form.controls.password.updateValueAndValidity();
    this.dialogo()?.abrir();
  }

  cerrar(): void {
    this.dialogo()?.cerrar();
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const valor = this.form.getRawValue();
    const actual = this.editando();
    this.guardando.set(true);
    this.errorForm.set('');
    const comun = {
      dni: valor.dni.trim(),
      nombre: valor.nombre.trim(),
      apellido: valor.apellido.trim(),
      email: valor.email.trim().toLowerCase(),
      nombreRol: valor.nombreRol,
    };
    const peticion = actual
      ? this.servicio.actualizar(actual.idUsuario, { ...comun, password: valor.password ? valor.password : null, estado: valor.estado })
      : this.servicio.crear({ ...comun, password: valor.password });
    peticion.subscribe({
      next: () => {
        this.guardando.set(false);
        this.cerrar();
        avisarOk(actual ? 'Usuario actualizado' : 'Usuario registrado');
        this.guardado.emit();
      },
      error: (err: unknown) => {
        this.guardando.set(false);
        this.errorForm.set(mensajeError(err));
      },
    });
  }
}
