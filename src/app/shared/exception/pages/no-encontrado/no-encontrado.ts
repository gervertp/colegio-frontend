import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Boton } from '../../../ui/boton/boton';

@Component({
  selector: 'app-no-encontrado',
  imports: [Boton, RouterLink],
  templateUrl: './no-encontrado.html',
})
export class NoEncontrado {}
