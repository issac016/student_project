import { CommonModule ,DatePipe} from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Student } from '../../models/student.model';
import { StudentService } from '../../services/student.service';

@Component({
  selector: 'app-student-detail',
  standalone: true,
  imports: [CommonModule,DatePipe],
  templateUrl: './student-detail.component.html',
  styleUrl: './student-detail.component.css'
})
export class StudentDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly studentService = inject(StudentService);

  protected student?: Student;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.router.navigate(['/dashboard']);
      return;
    }

    this.student = this.studentService.getStudentById(id);

    if (!this.student) {
      this.router.navigate(['/dashboard']);
    }
  }

  protected backToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  protected editStudent(): void {
    if (!this.student) {
      return;
    }

    this.router.navigate(['/'], {
      state: { studentToEdit: this.student }
    });
  }
}
