export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  address: string;
  dateOfBirth: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  phoneNumber: string;
  createdAt: string;
}
