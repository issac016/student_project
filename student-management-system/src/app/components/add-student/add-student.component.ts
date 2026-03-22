import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { StudentService } from '../../services/student.service';

@Component({
  selector: 'app-add-student',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-student.component.html',
  styleUrl: './add-student.component.css'
})
export class AddStudentComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly studentService = inject(StudentService);
  private readonly router = inject(Router);

  protected readonly genderOptions = ['Male', 'Female', 'Other'];
  protected successMessage = '';
  protected editingStudentId: string | null = null;

  protected readonly studentForm = this.formBuilder.nonNullable.group({
    firstName: ['', [Validators.required, Validators.maxLength(50)]],
    lastName: ['', [Validators.required, Validators.maxLength(50)]],
    address: ['', [Validators.required, Validators.maxLength(250)]],
    dateOfBirth: ['', Validators.required],
    age: [null as number | null, [Validators.required, Validators.min(1), Validators.max(120)]],
    gender: ['Male', Validators.required],
    phoneNumber: ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)]]
  });

  ngOnInit(): void {
    const editStudent = history.state?.studentToEdit;

    if (!editStudent?.id) {
      return;
    }

    this.editingStudentId = editStudent.id as string;
    this.studentForm.patchValue({
      firstName: editStudent.firstName,
      lastName: editStudent.lastName,
      address: editStudent.address,
      dateOfBirth: editStudent.dateOfBirth,
      age: editStudent.age,
      gender: editStudent.gender,
      phoneNumber: editStudent.phoneNumber
    });
    this.successMessage = 'Editing existing student details.';
  }

  protected saveStudent(): void {
    if (this.studentForm.invalid) {
      this.studentForm.markAllAsTouched();
      return;
    }

    const studentPayload = {
      firstName: this.studentForm.controls.firstName.value.trim(),
      lastName: this.studentForm.controls.lastName.value.trim(),
      address: this.studentForm.controls.address.value.trim(),
      dateOfBirth: this.studentForm.controls.dateOfBirth.value,
      age: Number(this.studentForm.controls.age.value),
      gender: this.studentForm.controls.gender.value as 'Male' | 'Female' | 'Other',
      phoneNumber: this.studentForm.controls.phoneNumber.value.trim()
    };

    if (this.editingStudentId) {
      const confirmed = window.confirm('Save changes to this student record?');

      if (!confirmed) {
        return;
      }

      this.studentService.updateStudent(this.editingStudentId, studentPayload);
      this.successMessage = 'Student updated successfully.';
      this.editingStudentId = null;
    } else {
      this.studentService.addStudent(studentPayload);
      this.successMessage = 'Student added successfully.';
    }

    this.resetForm();
  }

  protected goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  protected resetForm(): void {
    this.studentForm.reset({
      firstName: '',
      lastName: '',
      address: '',
      dateOfBirth: '',
      age: null,
      gender: 'Male',
      phoneNumber: ''
    });
  }

  protected clearMessage(): void {
    this.successMessage = '';
    this.editingStudentId = null;
    this.resetForm();
  }

  protected getErrorMessage(controlName: keyof typeof this.studentForm.controls): string {
    const control = this.studentForm.controls[controlName];

    if (!control.touched || !control.errors) {
      return '';
    }

    if (control.errors['required']) {
      return 'This field is required.';
    }

    if (control.errors['pattern']) {
      return 'Enter a valid 10-digit phone number.';
    }

    if (control.errors['min'] || control.errors['max']) {
      return 'Enter a valid age between 1 and 120.';
    }

    if (control.errors['maxlength']) {
      return 'Input is too long.';
    }

    return 'Invalid value.';
  }
}
