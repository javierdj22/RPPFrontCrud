export interface Hijo {
  id: number;
  idTrabajador: number;
  idHijo: number;
  estado: boolean;
  nombres?: string | null;
  nombreCompleto?: string | null;
  apPaterno?: string | null;
  apMaterno?: string | null;
  trabajador?: Trabajador | null;
  persona?: Persona | null;
}

export interface Persona {
  id: number;
  apPaterno: string | null;
  apMaterno: string | null;
  nombres: string | null;
  genero: string | null;
  fechaNacimiento: string | null;
  fechaRegistro: string | null;
  estado: boolean;
  trabajadores?: Trabajador[] | null;
  hijos?: Hijo[] | null;
}

export interface Trabajador {
  id: number;
  idPersona: number;
  nombreCompleto: string | null;
  fechaIngreso: string | null;
  estado: boolean;
  persona: Persona | null;
  hijos: Hijo[] | null;
}

export interface HijoResumen {
  id: number;
  nombres: string | null;
  nombreCompleto: string;
  apPaterno: string | null;
  apMaterno: string | null;
  estado: boolean;
}

export interface TrabajadorResumen {
  id: number;
  nombres: string | null;
  nombreCompleto: string;
  apPaterno: string | null;
  apMaterno: string | null;
  fechaIngreso: string | null;
  genero: string | null;
  estado: boolean;
  hijos: HijoResumen[] | null;
}

export interface TrabajadorFilter {
  nombreCompleto?: string | null;
  fechaNacimientoInicio?: string | null;
  fechaNacimientoFin?: string | null;
  genero?: string | null;
  tieneHijos?: string | null;
}
