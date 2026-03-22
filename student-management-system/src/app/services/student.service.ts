import { Injectable } from '@angular/core';
import { Student } from '../models/student.model';

@Injectable({
  providedIn: 'root'
})
export class StudentService {
  private readonly storageKey = 'students';

  addStudent(student: Omit<Student, 'id' | 'createdAt'>): Student {
    const students = this.getStudents();
    const newStudent: Student = {
      ...student,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString()
    };

    students.unshift(newStudent);
    this.saveStudents(students);
    return newStudent;
  }

  updateStudent(id: string, updatedStudent: Omit<Student, 'id' | 'createdAt'>): Student | null {
    const students = this.getStudents();
    const index = students.findIndex((student) => student.id === id);

    if (index === -1) {
      return null;
    }

    const savedStudent: Student = {
      ...students[index],
      ...updatedStudent,
      id
    };

    students[index] = savedStudent;
    this.saveStudents(students);
    return savedStudent;
  }

  getStudents(): Student[] {
    if (typeof localStorage === 'undefined') {
      return [];
    }

    const rawStudents = localStorage.getItem(this.storageKey);

    if (!rawStudents) {
      return [];
    }

    try {
      return JSON.parse(rawStudents) as Student[];
    } catch {
      return [];
    }
  }

  getStudentById(id: string): Student | undefined {
    return this.getStudents().find((student) => student.id === id);
  }

  deleteStudent(id: string): void {
    const filteredStudents = this.getStudents().filter((student) => student.id !== id);
    this.saveStudents(filteredStudents);
  }

  private saveStudents(students: Student[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(students));
  }
}
