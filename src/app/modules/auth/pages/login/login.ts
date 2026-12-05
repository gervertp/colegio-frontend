import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Alerta } from '../../../../shared/ui/alerta/alerta';
import { Boton } from '../../../../shared/ui/boton/boton';
import { Campo } from '../../../../shared/ui/campo/campo';
import { AuthService } from '../../services/auth.service';
import { rutaInicio } from '../../../../shared/routing/rutas';
import { SesionService } from '../../../../shared/security/sesion.service';
import { mensajeError } from '../../../../shared/exception/mensaje-error';

@Component({
  selector: 'app-login',
  imports: [Alerta, Boton, Campo, ReactiveFormsModule],
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);

  readonly enviando = signal(false);
  readonly error = signal('');
  readonly form = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  ingresar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.enviando.set(true);
    this.error.set('');
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: (respuesta) => {
        this.sesion.guardar(respuesta);
        void this.router.navigate([rutaInicio(respuesta.rol)]);
      },
      error: (err: unknown) => {
        this.error.set(mensajeError(err));
        this.enviando.set(false);
      },
    });
  }
}
