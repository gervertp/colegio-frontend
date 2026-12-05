import { Component, input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { controlesCuenta } from '../../forms/controles-cuenta';
import { Campo } from '../../../../shared/ui/campo/campo';

@Component({
  selector: 'app-cuenta-form',
  imports: [Campo, ReactiveFormsModule],
  templateUrl: './cuenta-form.html',
})
export class CuentaForm {
  readonly grupo = input.required<FormGroup<ReturnType<typeof controlesCuenta>>>();
  readonly editando = input(false);
  readonly parte = input<'personales' | 'acceso'>('personales');
}
