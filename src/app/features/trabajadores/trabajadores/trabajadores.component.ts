import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  Hijo,
  Persona,
  Trabajador,
  TrabajadorFilter,
  TrabajadorResumen,
} from '../../../core/models/trabajador.model';
import { TrabajadorService } from '../../../core/services/trabajador.service';
import { FiltroComponent } from '../../../shared/filtro/filtro.component';
import { ResultadoComponent } from '../../../shared/resultado/resultado.component';

@Component({
  selector: 'app-trabajadores',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FiltroComponent, ResultadoComponent],
  templateUrl: './trabajadores.component.html',
  styleUrl: './trabajadores.component.scss',
})
export class TrabajadoresComponent implements OnInit {
  trabajadores: TrabajadorResumen[] = [];
  loading = false;
  errorMessage: string | null = null;
  infoMessage: string | null = null;
  showFilters = false;
  showModal = false;
  showDeleteModal = false;
  selectedTrabajador: TrabajadorResumen | null = null;
  trabajadorDetalle: Trabajador | null = null;

  readonly generos = [
    { label: 'Masculino', value: 'M' },
    { label: 'Femenino', value: 'F' },
    { label: 'Otro', value: 'O' },
  ];

  readonly hijosOptions = [
    { label: 'Sí', value: 'S' },
    { label: 'No', value: 'N' },
  ];

  trabajadorForm: FormGroup = this.fb.group({
    id: [0],
    idPersona: [0, Validators.required],
    fechaIngreso: [''],
    estado: [true],
    persona: this.fb.group({
      id: [0],
      apPaterno: [''],
      apMaterno: [''],
      nombres: [''],
      genero: [''],
      fechaNacimiento: [''],
      fechaRegistro: [''],
      estado: [true],
    }),
    hijos: this.fb.array([]),
  });

  constructor(
    private readonly fb: FormBuilder,
    private readonly trabajadorService: TrabajadorService,
  ) {}

  ngOnInit(): void {
    this.cargarTrabajadores();
  }

  get hijosForm(): FormArray<FormGroup> {
    return this.trabajadorForm.get('hijos') as FormArray<FormGroup>;
  }

  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  onFilterApply(filtro: TrabajadorFilter): void {
    this.cargarTrabajadores(filtro);
  }

  onFilterReset(): void {
    this.cargarTrabajadores();
  }

  seleccionarTrabajador(trabajador: TrabajadorResumen): void {
    if (this.selectedTrabajador?.id === trabajador.id) {
      this.selectedTrabajador = null;
      this.trabajadorDetalle = null;
      return;
    }
    this.selectedTrabajador = trabajador;
    this.trabajadorDetalle = null;
  }

  abrirNuevo(): void {
    this.selectedTrabajador = null;
    this.trabajadorDetalle = null;
    this.resetearFormularioTrabajador();
    this.showModal = true;
  }

  abrirEdicion(): void {
    if (!this.selectedTrabajador) {
      this.establecerMensaje('Seleccione un trabajador para editar.');
      return;
    }

    this.loading = true;
    this.trabajadorService.obtenerPorId(this.selectedTrabajador.id).subscribe({
      next: (detalle) => {
        this.loading = false;
        const adaptado = this.adaptarDetalle(detalle);
        this.trabajadorDetalle = adaptado;
        this.resetearFormularioTrabajador();
        this.llenarFormularioTrabajador(adaptado);
        this.showModal = true;
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'No se pudo obtener la información del trabajador.';
      },
    });
  }

  cerrarModal(): void {
    this.showModal = false;
    this.trabajadorDetalle = null;
  }

  abrirEliminar(): void {
    if (!this.selectedTrabajador) {
      this.establecerMensaje('Seleccione un trabajador para eliminar.');
      return;
    }
    this.showDeleteModal = true;
  }

  cerrarEliminar(): void {
    this.showDeleteModal = false;
  }

  guardarTrabajador(): void {
    if (this.trabajadorForm.invalid) {
      this.trabajadorForm.markAllAsTouched();
      return;
    }

    const payload = this.construirPayload();
    const request$ =
      payload.id && payload.id > 0
        ? this.trabajadorService.actualizar(payload.id, payload)
        : this.trabajadorService.crear({ ...payload, id: 0 });

    request$.subscribe({
      next: () => {
        this.establecerMensaje('Trabajador guardado correctamente.');
        this.showModal = false;
        this.trabajadorDetalle = null;
        this.cargarTrabajadores();
      },
      error: () => {
        this.errorMessage = 'No se pudo guardar el trabajador.';
      },
    });
  }

  confirmarEliminar(): void {
    if (!this.selectedTrabajador) {
      return;
    }

    this.trabajadorService.eliminar(this.selectedTrabajador.id).subscribe({
      next: () => {
        this.establecerMensaje('Trabajador eliminado correctamente.');
        this.showDeleteModal = false;
        this.selectedTrabajador = null;
        this.trabajadorDetalle = null;
        this.cargarTrabajadores();
      },
      error: () => {
        this.errorMessage = 'No se pudo eliminar el trabajador.';
      },
    });
  }

  agregarHijo(): void {
    this.hijosForm.push(
      this.fb.group({
        id: [0],
        idTrabajador: [this.trabajadorDetalle?.id ?? 0],
        idHijo: [0],
        estado: [true],
        nombres: [''],
        apPaterno: [''],
        apMaterno: [''],
      }),
    );
  }

  eliminarHijo(index: number): void {
    this.hijosForm.removeAt(index);
  }

  private cargarTrabajadores(filtro?: TrabajadorFilter): void {
    this.loading = true;
    this.errorMessage = null;
    this.trabajadorService.listar(filtro ?? {}).subscribe({
      next: (data) => {
        this.trabajadores = Array.isArray(data)
          ? data.map((item) => ({
              id: item.id ?? 0,
              nombres: item.nombres ?? null,
              nombreCompleto: this.construirNombreCompleto(
                item.nombres ?? null,
                item.apPaterno ?? null,
                item.apMaterno ?? null,
                item.nombreCompleto ?? null,
              ) ?? '',
              apPaterno: item.apPaterno ?? null,
              apMaterno: item.apMaterno ?? null,
              fechaIngreso: item.fechaIngreso ?? null,
              genero: item.genero ?? null,
              estado: item.estado ?? false,
              hijos: (item.hijos ?? [])?.map((hijo) => ({
                id: hijo.id ?? 0,
                nombres: hijo.nombres ?? null,
                nombreCompleto:
                  this.construirNombreCompleto(
                    hijo.nombres ?? null,
                    hijo.apPaterno ?? null,
                    hijo.apMaterno ?? null,
                    hijo.nombreCompleto ?? null,
                  ) ?? '',
                apPaterno: hijo.apPaterno ?? null,
                apMaterno: hijo.apMaterno ?? null,
                estado: hijo.estado ?? false,
              })) ?? [],
            }))
          : [];
        this.loading = false;
        if (
          this.selectedTrabajador &&
          !this.trabajadores.some((t) => t.id === this.selectedTrabajador?.id)
        ) {
          this.selectedTrabajador = null;
          this.trabajadorDetalle = null;
        }
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'No se pudo cargar la lista de trabajadores.';
      },
    });
  }

  private resetearFormularioTrabajador(): void {
    this.trabajadorForm.reset({
      id: 0,
      idPersona: 0,
      fechaIngreso: '',
      estado: true,
      persona: {
        id: 0,
        apPaterno: '',
        apMaterno: '',
        nombres: '',
        genero: '',
        fechaNacimiento: '',
        fechaRegistro: '',
        estado: true,
      },
    });
    this.hijosForm.clear();
  }

  private llenarFormularioTrabajador(trabajador: Trabajador): void {
    this.trabajadorForm.patchValue({
      id: trabajador.id ?? 0,
      idPersona: trabajador.idPersona ?? trabajador.persona?.id ?? 0,
      fechaIngreso: this.aInputFechaHora(trabajador.fechaIngreso),
      estado: trabajador.estado ?? true,
      persona: {
        id: trabajador.persona?.id ?? 0,
        apPaterno: trabajador.persona?.apPaterno ?? '',
        apMaterno: trabajador.persona?.apMaterno ?? '',
        nombres: trabajador.persona?.nombres ?? '',
        genero: trabajador.persona?.genero ?? '',
        fechaNacimiento: this.aInputFechaHora(
          trabajador.persona?.fechaNacimiento ?? '',
        ),
        fechaRegistro: this.aInputFechaHora(
          trabajador.persona?.fechaRegistro ?? '',
        ),
        estado: trabajador.persona?.estado ?? true,
      },
    });

    this.hijosForm.clear();
    (trabajador.hijos ?? []).forEach((hijo) => {
      this.hijosForm.push(
        this.fb.group({
          id: [hijo.id ?? 0],
          idTrabajador: [hijo.idTrabajador ?? trabajador.id ?? 0],
          idHijo: [hijo.idHijo ?? hijo.id ?? 0],
          estado: [hijo.estado ?? true],
          nombres: [hijo.nombres ?? hijo.nombreCompleto ?? ''],
          apPaterno: [hijo.apPaterno ?? ''],
          apMaterno: [hijo.apMaterno ?? ''],
        }),
      );
    });
  }

  private construirPayload(): Trabajador {
    const raw = this.trabajadorForm.getRawValue();
    const personaForm = raw.persona as Persona;

    const personaNombres = this.limpiarTexto(personaForm?.nombres ?? undefined);
    const personaApPaterno = this.limpiarTexto(personaForm?.apPaterno ?? undefined);
    const personaApMaterno = this.limpiarTexto(personaForm?.apMaterno ?? undefined);

    const persona: Persona = {
      id: personaForm?.id ?? 0,
      apPaterno: personaApPaterno,
      apMaterno: personaApMaterno,
      nombres: personaNombres,
      genero: this.limpiarTexto(personaForm?.genero ?? undefined),
      fechaNacimiento: this.aIsoDesdeFecha(personaForm?.fechaNacimiento ?? ''),
      fechaRegistro: this.aIsoDesdeFecha(personaForm?.fechaRegistro ?? ''),
      estado: personaForm?.estado ?? true,
      trabajadores: null,
      hijos: null,
    };

    const hijos: Hijo[] =
      ((raw.hijos as Array<any> | null) ?? []).map((hijo) => {
        const hijoNombres = this.limpiarTexto(hijo?.nombres);
        const hijoApPaterno = this.limpiarTexto(hijo?.apPaterno);
        const hijoApMaterno = this.limpiarTexto(hijo?.apMaterno);
        return {
          id: hijo?.id ?? 0,
          idTrabajador: hijo?.idTrabajador ?? raw.id ?? 0,
          idHijo: hijo?.idHijo ?? hijo?.id ?? 0,
          estado: hijo?.estado ?? true,
          nombres: hijoNombres,
          nombreCompleto: this.construirNombreCompleto(
            hijoNombres,
            hijoApPaterno,
            hijoApMaterno,
            this.limpiarTexto(hijo?.nombreCompleto),
          ),
          apPaterno: hijoApPaterno,
          apMaterno: hijoApMaterno,
          trabajador: null,
          persona: null,
        };
      });

    const nombreCompleto = this.construirNombreCompleto(
      personaNombres,
      personaApPaterno,
      personaApMaterno,
      this.trabajadorDetalle?.nombreCompleto ?? null,
    );

    return {
      id: raw.id ?? 0,
      idPersona: raw.idPersona ?? persona.id ?? 0,
      nombreCompleto,
      fechaIngreso: this.aIsoDesdeFecha(raw.fechaIngreso ?? ''),
      estado: raw.estado ?? true,
      persona,
      hijos,
    };
  }

  private aInputFechaHora(value: string | null | undefined): string {
    if (!value) {
      return '';
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return '';
    }
    const off = date.getTimezoneOffset();
    const localDate = new Date(date.getTime() - off * 60000);
    return localDate.toISOString().slice(0, 16);
  }

  private aIsoDesdeFecha(value: string | null | undefined): string | null {
    if (!value) {
      return null;
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return null;
    }
    return date.toISOString();
  }

  private establecerMensaje(message: string): void {
    this.infoMessage = message;
    setTimeout(() => {
      this.infoMessage = null;
    }, 3000);
  }

  private limpiarTexto(valor: string | null | undefined): string | null {
    if (valor === null || valor === undefined) {
      return null;
    }
    const texto = `${valor}`.trim();
    return texto.length ? texto : null;
  }

  private construirNombreCompleto(
    nombres: string | null,
    apPaterno: string | null,
    apMaterno: string | null,
    fallback: string | null = null,
  ): string | null {
    const partes = [this.limpiarTexto(nombres), this.limpiarTexto(apPaterno), this.limpiarTexto(apMaterno)].filter(
      (parte): parte is string => !!parte,
    );
    if (partes.length > 0) {
      return partes.join(' ').replace(/\s+/g, ' ').trim();
    }
    const auxiliar = this.limpiarTexto(fallback);
    return auxiliar;
  }

  private adaptarDetalle(data: any): Trabajador {
    if (!data) {
      return {
        id: 0,
        idPersona: 0,
        nombreCompleto: null,
        fechaIngreso: null,
        estado: true,
        persona: {
          id: 0,
          apPaterno: null,
          apMaterno: null,
          nombres: null,
          genero: null,
          fechaNacimiento: null,
          fechaRegistro: null,
          estado: true,
          trabajadores: null,
          hijos: null,
        },
        hijos: [],
      };
    }

    const personaFuente = data.persona ?? {};
    const nombres = this.limpiarTexto(personaFuente.nombres ?? data.nombres ?? data.nombreCompleto);
    const apPaterno = this.limpiarTexto(personaFuente.apPaterno ?? data.apPaterno);
    const apMaterno = this.limpiarTexto(personaFuente.apMaterno ?? data.apMaterno);

    const persona: Persona = {
      id: personaFuente.id ?? data.idPersona ?? 0,
      apPaterno,
      apMaterno,
      nombres,
      genero: this.limpiarTexto(personaFuente.genero ?? data.genero),
      fechaNacimiento: this.limpiarTexto(personaFuente.fechaNacimiento ?? data.fechaNacimiento),
      fechaRegistro: this.limpiarTexto(personaFuente.fechaRegistro ?? data.fechaRegistro),
      estado:
        typeof personaFuente.estado === 'boolean'
          ? personaFuente.estado
          : typeof data.estado === 'boolean'
          ? data.estado
          : true,
      trabajadores: null,
      hijos: null,
    };

    const hijosFuente: any[] = Array.isArray(data.hijos)
      ? data.hijos
      : Array.isArray(personaFuente.hijos)
      ? personaFuente.hijos
      : [];

    const hijos: Hijo[] = hijosFuente.map((hijo) => {
      const hijoNombres = this.limpiarTexto(hijo?.nombres ?? hijo?.nombre ?? hijo?.nombreCompleto);
      const hijoApPaterno = this.limpiarTexto(hijo?.apPaterno);
      const hijoApMaterno = this.limpiarTexto(hijo?.apMaterno);
      return {
        id: hijo?.id ?? 0,
        idTrabajador: hijo?.idTrabajador ?? data.id ?? persona.id ?? 0,
        idHijo: hijo?.idHijo ?? hijo?.id ?? 0,
        estado: hijo?.estado ?? true,
        nombres: hijoNombres,
        nombreCompleto: this.construirNombreCompleto(
          hijoNombres,
          hijoApPaterno,
          hijoApMaterno,
          this.limpiarTexto(hijo?.nombreCompleto),
        ),
        apPaterno: hijoApPaterno,
        apMaterno: hijoApMaterno,
        trabajador: null,
        persona: null,
      };
    });

    return {
      id: data.id ?? persona.id ?? 0,
      idPersona: data.idPersona ?? persona.id ?? 0,
      nombreCompleto: this.construirNombreCompleto(
        persona.nombres,
        persona.apPaterno,
        persona.apMaterno,
        this.limpiarTexto(data.nombreCompleto),
      ),
      fechaIngreso: this.limpiarTexto(data.fechaIngreso),
      estado: data.estado ?? persona.estado ?? true,
      persona,
      hijos,
    };
  }
}
