import { CommonModule } from '@angular/common';
import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { Student } from '../../models/student.model';
import { StudentService } from '../../services/student.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  private readonly studentService = inject(StudentService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchSubject = new Subject<string>();

  protected students: Student[] = [];
  protected filteredStudents: Student[] = [];
  protected searchTerm = '';

  ngOnInit(): void {
    this.initializeSearch();
    this.loadStudents();
  }

  protected loadStudents(): void {
    this.students = this.studentService.getStudents();
    this.filteredStudents = this.filterStudents(this.searchTerm);
  }

  protected onSearchChange(searchTerm: string): void {
    this.searchTerm = searchTerm;
    this.searchSubject.next(searchTerm);
  }

  protected viewStudent(id: string): void {
    this.router.navigate(['/student', id]);
  }

  protected editStudent(student: Student, event: Event): void {
    event.stopPropagation();
    this.router.navigate(['/'], {
      state: { studentToEdit: student }
    });
  }

  protected deleteStudent(student: Student, event: Event): void {
    event.stopPropagation();
    const confirmed = window.confirm(`Delete ${student.firstName} ${student.lastName}?`);

    if (!confirmed) {
      return;
    }

    this.studentService.deleteStudent(student.id);
    this.loadStudents();
  }

  protected navigateToAddStudent(): void {
    this.router.navigate(['/']);
  }

  private initializeSearch(): void {
    this.searchSubject
      .pipe(
        debounceTime(150),
        distinctUntilChanged(),
        switchMap((searchTerm) => of(this.filterStudents(searchTerm))),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((students) => {
        this.filteredStudents = students;
      });
  }

  private filterStudents(searchTerm: string): Student[] {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return this.students.filter((student) => {
      if (!normalizedSearch) {
        return true;
      }

      return (
        student.firstName.toLowerCase().includes(normalizedSearch) ||
        student.lastName.toLowerCase().includes(normalizedSearch)
      );
    });
  }
}
