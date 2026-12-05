import { Rol } from '../models/sesion.model';

export interface LoginResponse {
  token: string;
  tipo: string;
  idUsuario: number;
  nombre: string;
  apellido: string;
  rol: Rol;
  expiraEn: number;
}
