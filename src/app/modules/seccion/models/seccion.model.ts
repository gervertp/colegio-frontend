export interface Seccion {
  idSeccion: number;
  nombreSeccion: string;
  nivel: 'PRIMARIA' | 'SECUNDARIA';
  periodoAcademico: string;
  capacidadMaxima: number;
  estado: boolean;
}

export interface SeccionCrear {
  nombreSeccion: string;
  nivel: 'PRIMARIA' | 'SECUNDARIA';
  periodoAcademico: string;
  capacidadMaxima: number;
}

export interface SeccionEditar extends SeccionCrear {
  estado: boolean;
}
