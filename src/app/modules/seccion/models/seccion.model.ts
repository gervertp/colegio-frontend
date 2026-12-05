export interface Seccion {
  idSeccion: number;
  nombreSeccion: string;
  nivel: 'PRIMARIA' | 'SECUNDARIA';
  periodoAcademico: string;
  capacidadMaxima: number;
  estado: boolean;
}
