import { VarianteBoton } from '../boton/boton';

export interface Columna<T> {
  titulo: string;
  /** Texto destacado junto al título, por ejemplo el porcentaje. */
  sufijo?: string;
  valor: (fila: T) => string | number | null | undefined;
  /** Si devuelve una clase CSS, el valor se muestra como insignia de ese color. */
  clase?: (fila: T) => string;
  /** Texto que aparece al pasar el mouse. */
  ayuda?: (fila: T) => string;
}

export interface AccionTabla<T> {
  clave: string;
  titulo: string;
  icono: string;
  variante: VarianteBoton;
  visible?: (fila: T) => boolean;
  /** Si se indica, la acción es un enlace en lugar de un evento. */
  enlace?: (fila: T) => (string | number)[];
}

export const insigniaEstado = (activo: boolean) => (activo ? 'estado-on' : 'estado-off');
