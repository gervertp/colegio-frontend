import { Component, input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

export function controlesCuenta() {
  return {
    dni: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^\d{8}$/)] }),
    nombre: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^[\p{L} .'’-]+$/u), Validators.maxLength(100)] }),
    apellido: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^[\p{L} .'’-]+$/u), Validators.maxLength(100)] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email, Validators.maxLength(150)] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.minLength(8), Validators.maxLength(72)] }),
  };
}
export interface CuentaDatos {
  dni: string;
  nombre: string;
  apellido: string;
  email: string;
  password: string | null;
}

@Component({
  selector: 'app-cuenta-form',
  imports: [ReactiveFormsModule],
  template: `
    <fieldset [formGroup]="grupo()">
      @if (parte() === 'personales') {
      <legend class="fs-6 fw-semibold">Datos personales</legend>
      <div class="mb-3">
        <label class="form-label" for="cuenta-dni">DNI <span class="req">*</span></label>
        <input id="cuenta-dni" class="form-control" formControlName="dni" maxlength="8" inputmode="numeric" />
        @if (grupo().controls.dni.touched && grupo().controls.dni.invalid) { <div class="form-error">Ingresa un DNI de 8 dígitos.</div> }
      </div>
      <div class="row">
        <div class="col-md-6 mb-3">
          <label class="form-label" for="cuenta-nombre">Nombres <span class="req">*</span></label>
          <input id="cuenta-nombre" class="form-control" formControlName="nombre" maxlength="100" autocomplete="given-name" />
          @if (grupo().controls.nombre.touched && grupo().controls.nombre.invalid) { <div class="form-error">Ingresa los nombres (solo letras).</div> }
        </div>
        <div class="col-md-6 mb-3">
          <label class="form-label" for="cuenta-apellido">Apellidos <span class="req">*</span></label>
          <input id="cuenta-apellido" class="form-control" formControlName="apellido" maxlength="100" autocomplete="family-name" />
          @if (grupo().controls.apellido.touched && grupo().controls.apellido.invalid) { <div class="form-error">Ingresa los apellidos (solo letras).</div> }
        </div>
      </div>
      } @else {
      <legend class="fs-6 fw-semibold">Cuenta de acceso</legend>
      <div class="ayuda mb-3">Con estos datos la persona iniciará sesión en el sistema.</div>
      <div class="mb-3">
        <label class="form-label" for="cuenta-email">Correo de acceso <span class="req">*</span></label>
        <input id="cuenta-email" class="form-control" type="email" formControlName="email" maxlength="150" autocomplete="off" />
        @if (grupo().controls.email.touched && grupo().controls.email.invalid) { <div class="form-error">Ingresa un correo válido.</div> }
      </div>
      <div class="mb-3">
        <label class="form-label" for="cuenta-password">{{ editando() ? 'Nueva contraseña (opcional)' : 'Contraseña' }} @if (!editando()) { <span class="req">*</span> }</label>
        <input id="cuenta-password" class="form-control" type="password" formControlName="password" maxlength="72" autocomplete="new-password" />
        <div class="ayuda">{{ editando() ? 'Déjala vacía para conservar la contraseña actual.' : 'Se usará junto con el correo para iniciar sesión.' }} Entre 8 y 72 caracteres.</div>
        @if (grupo().controls.password.touched && grupo().controls.password.invalid) { <div class="form-error">La contraseña debe tener entre 8 y 72 caracteres.</div> }
      </div>
      }
    </fieldset>
  `,
})
export class CuentaForm {
  readonly grupo = input.required<FormGroup<ReturnType<typeof controlesCuenta>>>();
  readonly editando = input(false);
  readonly parte = input<'personales' | 'acceso'>('personales');
}
