/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SystemDatabase } from './types';

export const initialDatabase: SystemDatabase = {
  users: [
    {
      id: "U001",
      username: "admin",
      name: "School Admin (DugsiPlus)",
      role: "School Admin",
      email: "admin@dugsiplus.com",
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
      status: "Active",
      passwordHash: "password123"
    },
    {
      id: "U003",
      username: "teacher_amina",
      name: "Prof. Amina Warsame",
      role: "Teacher",
      email: "amina.w@dugsiplus.com",
      avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150",
      status: "Active",
      passwordHash: "password123",
      targetId: "T001"
    },
    {
      id: "U004",
      username: "student_abdullahi",
      name: "Abdullahi Mohamed",
      role: "Student",
      email: "abdullahi.m@dugsiplus.com",
      avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
      status: "Active",
      passwordHash: "password123",
      targetId: "S001"
    }
  ],
  classes: [
    { id: "CL001", name: "Grade 10-A", room: "Block A - Room 102", capacity: 30 },
    { id: "CL002", name: "Grade 11-B", room: "Block B - Room 204", capacity: 25 },
    { id: "CL003", name: "Grade 12-C", room: "Block C - Room 301", capacity: 20 }
  ],
  subjects: [
    { id: "SUB001", name: "Advanced Mathematics", code: "MATH202" },
    { id: "SUB002", name: "Organic Chemistry", code: "CHEM105" },
    { id: "SUB003", name: "Classical Physics", code: "PHYS101" },
    { id: "SUB004", name: "World History", code: "HIST301" },
    { id: "SUB005", name: "Molecular Biology", code: "BIO101" },
    { id: "SUB006", name: "English Literature", code: "ENG201" }
  ],
  teachers: [
    {
      id: "T001",
      employeeNo: "EMP-2026-01",
      name: "Prof. Amina Warsame",
      email: "amina.w@dugsiplus.com",
      phone: "+252 61 555 1234",
      qualification: "M.Sc. in Mathematics Education",
      status: "Active",
      joiningDate: "2024-01-15",
      gender: "Female"
    },
    {
      id: "T002",
      employeeNo: "EMP-2026-02",
      name: "Dr. Yusuf Farah",
      email: "yusuf.farah@dugsiplus.com",
      phone: "+252 61 555 5678",
      qualification: "Ph.D. in Organic Chemistry",
      status: "Active",
      joiningDate: "2023-08-20",
      gender: "Male"
    },
    {
      id: "T003",
      employeeNo: "EMP-2026-03",
      name: "Mrs. Sarah Ibrahim",
      email: "sarah.ibrahim@dugsiplus.com",
      phone: "+252 61 555 9012",
      qualification: "B.A. in History & English Literature",
      status: "Active",
      joiningDate: "2025-02-10",
      gender: "Female"
    }
  ],
  students: [
    {
      id: "S001",
      admissionNo: "ADM-2026-001",
      name: "Abdullahi Mohamed",
      email: "abdullahi.m@dugsiplus.com",
      phone: "+252 61 555 8811",
      dateOfBirth: "2010-04-12",
      classId: "CL001",
      status: "Active",
      guardianName: "Mohamed Elmi",
      guardianPhone: "+252 61 555 8800",
      address: "Hodan District, Mogadishu",
      enrollmentDate: "2026-01-10",
      gender: "Male"
    },
    {
      id: "S002",
      admissionNo: "ADM-2026-002",
      name: "Fatuma Ali",
      email: "fatuma.ali@dugsiplus.com",
      phone: "+252 61 555 8822",
      dateOfBirth: "2011-09-25",
      classId: "CL001",
      status: "Active",
      guardianName: "Ali Nur",
      guardianPhone: "+252 61 555 8801",
      address: "Waberi District, Mogadishu",
      enrollmentDate: "2026-01-12",
      gender: "Female"
    },
    {
      id: "S003",
      admissionNo: "ADM-2026-003",
      name: "Bilal Hassan",
      email: "bilal.hassan@dugsiplus.com",
      phone: "+252 61 555 8833",
      dateOfBirth: "2009-11-05",
      classId: "CL002",
      status: "Active",
      guardianName: "Hassan Mire",
      guardianPhone: "+252 61 555 8802",
      address: "Bondhere District, Mogadishu",
      enrollmentDate: "2025-09-01",
      gender: "Male"
    },
    {
      id: "S004",
      admissionNo: "ADM-2026-004",
      name: "Halima Abdi",
      email: "halima.abdi@dugsiplus.com",
      phone: "+252 61 555 8844",
      dateOfBirth: "2010-01-18",
      classId: "CL002",
      status: "Active",
      guardianName: "Abdi Gure",
      guardianPhone: "+252 61 555 8803",
      address: "Boondheere, Mogadishu",
      enrollmentDate: "2025-09-02",
      gender: "Female"
    },
    {
      id: "S005",
      admissionNo: "ADM-2026-005",
      name: "Khalid Omar",
      email: "khalid.omar@dugsiplus.com",
      phone: "+252 61 555 8855",
      dateOfBirth: "2008-07-30",
      classId: "CL003",
      status: "Active",
      guardianName: "Omar Duale",
      guardianPhone: "+252 61 555 8804",
      address: "Yaashiid, Mogadishu",
      enrollmentDate: "2024-09-05",
      gender: "Male"
    },
    {
      id: "S006",
      admissionNo: "ADM-2026-006",
      name: "Yasmin Dahir",
      email: "yasmin.dahir@dugsiplus.com",
      phone: "+252 61 555 8866",
      dateOfBirth: "2009-02-14",
      classId: "CL003",
      status: "Active",
      guardianName: "Dahir Osoble",
      guardianPhone: "+252 61 555 8805",
      address: "Hamar Jajab, Mogadishu",
      enrollmentDate: "2024-09-05",
      gender: "Female"
    }
  ],
  assignments: [
    { id: "A001", classId: "CL001", subjectId: "SUB001", teacherId: "T001" }, // Grade 10-A, Mathematics, Amina Warsame
    { id: "A002", classId: "CL001", subjectId: "SUB002", teacherId: "T002" }, // Grade 10-A, Chemistry, Yusuf Farah
    { id: "A003", classId: "CL002", subjectId: "SUB003", teacherId: "T002" }, // Grade 11-B, Physics, Yusuf Farah
    { id: "A004", classId: "CL002", subjectId: "SUB004", teacherId: "T003" }, // Grade 11-B, History, Sarah Ibrahim
    { id: "A005", classId: "CL003", subjectId: "SUB005", teacherId: "T003" }  // Grade 12-C, Biology, Sarah Ibrahim
  ],
  attendance: [
    // Attendance data for Grade 10-A (CL001) for yesterday
    { id: "AT001", date: "2026-07-08", studentId: "S001", classId: "CL001", status: "Present", markedBy: "Prof. Amina Warsame" },
    { id: "AT002", date: "2026-07-08", studentId: "S002", classId: "CL001", status: "Present", markedBy: "Prof. Amina Warsame" },
    // Attendance data for Grade 11-B (CL002) for yesterday
    { id: "AT003", date: "2026-07-08", studentId: "S003", classId: "CL002", status: "Absent", markedBy: "Mrs. Sarah Ibrahim", remarks: "Sick leave requested" },
    { id: "AT004", date: "2026-07-08", studentId: "S004", classId: "CL002", status: "Present", markedBy: "Mrs. Sarah Ibrahim" },
    // Attendance data for Grade 12-C (CL003) for yesterday
    { id: "AT005", date: "2026-07-08", studentId: "S005", classId: "CL003", status: "Present", markedBy: "Mrs. Sarah Ibrahim" },
    { id: "AT006", date: "2026-07-08", studentId: "S006", classId: "CL003", status: "Late", markedBy: "Mrs. Sarah Ibrahim", remarks: "Late public transport" },

    // Attendance data for today (2026-07-09) pre-marked to avoid starting completely empty
    { id: "AT007", date: "2026-07-09", studentId: "S001", classId: "CL001", status: "Present", markedBy: "Prof. Amina Warsame" },
    { id: "AT008", date: "2026-07-09", studentId: "S002", classId: "CL001", status: "Late", markedBy: "Prof. Amina Warsame" }
  ],
  activities: [
    {
      id: "ACT001",
      timestamp: "2026-07-09T08:00:00.000Z",
      userId: "U001",
      userName: "School Admin (DugsiPlus)",
      userRole: "School Admin",
      action: "System Setup",
      details: "Initialized DugsiPlus school management modules with initial data."
    },
    {
      id: "ACT002",
      timestamp: "2026-07-09T08:15:00.000Z",
      userId: "U003",
      userName: "Prof. Amina Warsame",
      userRole: "Teacher",
      action: "Attendance Marked",
      details: "Logged attendance for Grade 10-A (2 students logged)."
    }
  ]
};
