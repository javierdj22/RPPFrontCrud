import { Routes } from '@angular/router';
import { TrabajadoresComponent } from './features/trabajadores/trabajadores/trabajadores.component';

export const routes: Routes = [
  {
    path: '',
    component: TrabajadoresComponent,
  },
  {
    path: '**',
    redirectTo: '',
  },
];
