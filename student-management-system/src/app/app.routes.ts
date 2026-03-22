import { Routes } from '@angular/router';
import { AddStudentComponent } from './components/add-student/add-student.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { StudentDetailComponent } from './components/student-detail/student-detail.component';

export const routes: Routes = [
  {
    path: '',
    component: AddStudentComponent
  },
  {
    path: 'dashboard',
    component: DashboardComponent
  },
  {
    path: 'student/:id',
    component: StudentDetailComponent
  },
  {
    path: '**',
    redirectTo: ''
  }
];
