/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'School Admin' | 'Teacher' | 'Student';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  email: string;
  avatarUrl?: string;
  status: 'Active' | 'Inactive';
  passwordHash: string; // Stored in state for mock authentication
  targetId?: string; // Links to Student or Teacher profile if applicable
}

export interface Student {
  id: string;
  admissionNo: string;
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  classId: string; // Associated Class
  status: 'Active' | 'Suspended' | 'Alumni';
  guardianName: string;
  guardianPhone: string;
  address: string;
  enrollmentDate: string;
  gender: 'Male' | 'Female' | 'Other';
}

export interface Teacher {
  id: string;
  employeeNo: string;
  name: string;
  email: string;
  phone: string;
  qualification: string;
  status: 'Active' | 'On Leave';
  joiningDate: string;
  gender: 'Male' | 'Female';
}

export interface Class {
  id: string;
  name: string; // e.g., "Grade 10-A"
  room: string;
  capacity: number;
}

export interface Subject {
  id: string;
  name: string; // e.g., "Algebra & Geometry"
  code: string; // e.g., "MATH101"
}

// Assignment relationship: links a teacher to a subject inside a specific class
export interface ClassAssignment {
  id: string;
  classId: string;
  subjectId: string;
  teacherId: string;
}

export interface Attendance {
  id: string;
  date: string; // YYYY-MM-DD
  studentId: string;
  classId: string;
  status: 'Present' | 'Absent' | 'Late' | 'Excused';
  remarks?: string;
  markedBy: string; // Name of user who logged it
}

export interface Activity {
  id: string;
  timestamp: string; // ISO String
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string; // e.g., "Updated Student Profile"
  details: string; // Extra details
}

export interface SystemDatabase {
  users: User[];
  students: Student[];
  teachers: Teacher[];
  classes: Class[];
  subjects: Subject[];
  assignments: ClassAssignment[];
  attendance: Attendance[];
  activities: Activity[];
}
