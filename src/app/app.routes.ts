import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'tasks',
    pathMatch: 'full'
  },
  {
    path: 'tasks',
    loadComponent: () =>
      import('./task-list/task-list.component')
        .then(m => m.TaskListComponent),
    title: 'Liste des Tâches'
  }
];
