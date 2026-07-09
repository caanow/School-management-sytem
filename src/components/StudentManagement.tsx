/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  GraduationCap, 
  Search, 
  Plus, 
  Edit2, 
  Trash2, 
  Eye, 
  X, 
  BookOpen, 
  Calendar, 
  Phone, 
  Mail, 
  User, 
  MapPin, 
  ShieldAlert,
  ArrowUpDown
} from 'lucide-react';
import { Student, Class, Attendance, UserRole } from '../types';

interface StudentManagementProps {
  students: Student[];
  classes: Class[];
  attendance: Attendance[];
  userRole: UserRole;
  onAddStudent: (student: Student) => void;
  onUpdateStudent: (student: Student) => void;
  onDeleteStudent: (studentId: string) => void;
  onLogActivity: (action: string, details: string) => void;
}

export default function StudentManagement({
  students,
  classes,
  attendance,
  userRole,
  onAddStudent,
  onUpdateStudent,
  onDeleteStudent,
  onLogActivity
}: StudentManagementProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClassId, setSelectedClassId] = useState('all');
  
  // Modals & Action States
  const [activeFormMode, setActiveFormMode] = useState<'none' | 'add' | 'edit'>('none');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [viewProfileStudent, setViewProfileStudent] = useState<Student | null>(null);

  // Form State
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formDob, setFormDob] = useState('');
  const [formClassId, setFormClassId] = useState('');
  const [formStatus, setFormStatus] = useState<'Active' | 'Suspended' | 'Alumni'>('Active');
  const [formGuardianName, setFormGuardianName] = useState('');
  const [formGuardianPhone, setFormGuardianPhone] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formGender, setFormGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [formError, setFormError] = useState('');

  // Access Control check
  const canEdit = userRole === 'School Admin';

  const resetForm = () => {
    setFormName('');
    setFormEmail('');
    setFormPhone('');
    setFormDob('');
    setFormClassId(classes[0]?.id || '');
    setFormStatus('Active');
    setFormGuardianName('');
    setFormGuardianPhone('');
    setFormAddress('');
    setFormGender('Male');
    setFormError('');
  };

  const handleOpenAdd = () => {
    resetForm();
    setActiveFormMode('add');
    setSelectedStudent(null);
  };

  const handleOpenEdit = (student: Student) => {
    resetForm();
    setSelectedStudent(student);
    setFormName(student.name);
    setFormEmail(student.email);
    setFormPhone(student.phone);
    setFormDob(student.dateOfBirth);
    setFormClassId(student.classId);
    setFormStatus(student.status);
    setFormGuardianName(student.guardianName);
    setFormGuardianPhone(student.guardianPhone);
    setFormAddress(student.address);
    setFormGender(student.gender);
    setActiveFormMode('edit');
  };

  const handleDelete = (student: Student) => {
    if (!canEdit) {
      alert("Only Administrators can modify student records.");
      return;
    }
    if (confirm(`Are you sure you want to permanently delete student ${student.name} and all associated logs?`)) {
      onDeleteStudent(student.id);
      onLogActivity('Deleted Student', `Permanently deleted student record for ${student.name} (${student.admissionNo}).`);
      if (viewProfileStudent?.id === student.id) {
        setViewProfileStudent(null);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formName.trim() || !formEmail.trim() || !formPhone.trim() || !formClassId || !formGuardianName.trim() || !formGuardianPhone.trim()) {
      setFormError('Please fill out all required fields.');
      return;
    }

    if (activeFormMode === 'add') {
      const newStudent: Student = {
        id: `S${Math.floor(1000 + Math.random() * 9000)}`,
        admissionNo: `ADM-2026-${Math.floor(100 + Math.random() * 900)}`,
        name: formName.trim(),
        email: formEmail.trim(),
        phone: formPhone.trim(),
        dateOfBirth: formDob,
        classId: formClassId,
        status: formStatus,
        guardianName: formGuardianName.trim(),
        guardianPhone: formGuardianPhone.trim(),
        address: formAddress.trim(),
        enrollmentDate: new Date().toISOString().split('T')[0],
        gender: formGender
      };
      onAddStudent(newStudent);
      onLogActivity('Created Student', `Admitted new student: ${newStudent.name} (${newStudent.admissionNo}).`);
    } else if (activeFormMode === 'edit' && selectedStudent) {
      const updatedStudent: Student = {
        ...selectedStudent,
        name: formName.trim(),
        email: formEmail.trim(),
        phone: formPhone.trim(),
        dateOfBirth: formDob,
        classId: formClassId,
        status: formStatus,
        guardianName: formGuardianName.trim(),
        guardianPhone: formGuardianPhone.trim(),
        address: formAddress.trim(),
        gender: formGender
      };
      onUpdateStudent(updatedStudent);
      onLogActivity('Updated Student', `Modified student profile for ${updatedStudent.name} (${updatedStudent.admissionNo}).`);
    }

    setActiveFormMode('none');
    resetForm();
  };

  // Calculations for profile records
  const calculateStudentAttendance = (studentId: string) => {
    const studentLogs = attendance.filter(a => a.studentId === studentId);
    if (studentLogs.length === 0) return 100;
    const present = studentLogs.filter(a => a.status === 'Present' || a.status === 'Late' || a.status === 'Excused').length;
    return Math.round((present / studentLogs.length) * 100);
  };

  // Filter students
  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          student.admissionNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          student.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClass = selectedClassId === 'all' ? true : student.classId === selectedClassId;
    return matchesSearch && matchesClass;
  });

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl lg:text-2xl font-sans font-bold text-white tracking-tight">Student Management</h2>
          <p className="text-slate-400 text-xs lg:text-sm mt-0.5">Admit new students, assign grades/classes, and review student academic folders.</p>
        </div>
        {canEdit && activeFormMode === 'none' && (
          <button
            id="btn-add-student-trigger"
            onClick={handleOpenAdd}
            className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-md self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Admit Student</span>
          </button>
        )}
      </div>

      {/* Form Overlay (Drawer or Modal style, highly mobile-friendly) */}
      {activeFormMode !== 'none' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 lg:p-6 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-800/60">
            <h3 className="font-sans font-bold text-slate-100 text-sm lg:text-base">
              {activeFormMode === 'add' ? 'New Student Admission Folder' : `Edit Student Record: ${selectedStudent?.admissionNo}`}
            </h3>
            <button 
              onClick={() => setActiveFormMode('none')} 
              className="text-xs text-slate-500 hover:text-slate-300 font-medium"
            >
              Close
            </button>
          </div>

          {formError && (
            <div className="flex items-start gap-2.5 p-3 bg-rose-950/40 border border-rose-900/30 rounded-xl text-rose-400 text-xs font-medium">
              <ShieldAlert className="w-4.5 h-4.5 shrink-0 text-rose-400" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Student Info */}
            <div className="space-y-4 md:border-r md:border-slate-800/80 md:pr-4">
              <h4 className="text-xs uppercase font-mono tracking-wider text-emerald-400 font-bold">Personal Information</h4>
              <div>
                <label className="block text-xs text-slate-400 font-bold mb-1">Full Name *</label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Samir Abdi"
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-slate-400 font-bold mb-1">Gender</label>
                  <select
                    value={formGender}
                    onChange={(e) => setFormGender(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3 text-xs focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 font-bold mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={formDob}
                    onChange={(e) => setFormDob(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-400 font-bold mb-1">Email Address *</label>
                <input
                  type="email"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  placeholder="samir@dugsiplus.com"
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3 text-xs"
                />
              </div>
            </div>

            {/* Academic Placement */}
            <div className="space-y-4 md:border-r md:border-slate-800/80 md:px-4">
              <h4 className="text-xs uppercase font-mono tracking-wider text-emerald-400 font-bold">Academics & Contact</h4>
              <div>
                <label className="block text-xs text-slate-400 font-bold mb-1">Assigned Grade Class *</label>
                <select
                  value={formClassId}
                  onChange={(e) => setFormClassId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3 text-xs focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="" disabled>Select Class</option>
                  {classes.map(cls => (
                    <option key={cls.id} value={cls.id}>{cls.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 font-bold mb-1">Phone Number *</label>
                <input
                  type="text"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  placeholder="e.g. +252 61..."
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 font-bold mb-1">Registration Status</label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3 text-xs focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="Active">Active Student</option>
                  <option value="Suspended">Suspended</option>
                  <option value="Alumni">Alumni / Graduated</option>
                </select>
              </div>
            </div>

            {/* Guardian Folder */}
            <div className="space-y-4 md:pl-4">
              <h4 className="text-xs uppercase font-mono tracking-wider text-emerald-400 font-bold">Guardian & Residence</h4>
              <div>
                <label className="block text-xs text-slate-400 font-bold mb-1">Guardian / Parent Name *</label>
                <input
                  type="text"
                  value={formGuardianName}
                  onChange={(e) => setFormGuardianName(e.target.value)}
                  placeholder="Full name of guardian"
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 font-bold mb-1">Guardian Phone *</label>
                <input
                  type="text"
                  value={formGuardianPhone}
                  onChange={(e) => setFormGuardianPhone(e.target.value)}
                  placeholder="Phone number of guardian"
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 font-bold mb-1">Residential Address</label>
                <input
                  type="text"
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  placeholder="e.g. Hodan district, Mogadishu"
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3 text-xs"
                />
              </div>
            </div>

            <div className="md:col-span-3 pt-3 border-t border-slate-800/60 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveFormMode('none')}
                className="bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-bold px-4 py-2 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btn-save-student"
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-5 py-2 rounded-xl transition-colors"
              >
                Save Record Folder
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Interactive Student Folder View Modal (Triggered on Row Details, mobile-friendly overlay) */}
      {viewProfileStudent && (
        <div className="p-5 lg:p-6 bg-slate-900 border border-slate-800 rounded-2xl relative space-y-4">
          <button 
            id="btn-close-profile-modal"
            onClick={() => setViewProfileStudent(null)}
            className="absolute top-4 right-4 p-1.5 bg-slate-950 hover:bg-slate-850 rounded-lg text-slate-400 hover:text-white border border-slate-850"
            title="Close profile details"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center pb-4 border-b border-slate-800/80">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20 shadow-inner">
              <GraduationCap className="w-9 h-9" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-sans font-bold text-white">{viewProfileStudent.name}</h3>
                <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-400 rounded-full font-mono text-[10px] font-bold uppercase border border-emerald-500/20">
                  {viewProfileStudent.status}
                </span>
              </div>
              <p className="text-slate-400 font-mono text-xs mt-1">Admission Folder: {viewProfileStudent.admissionNo}</p>
              <p className="text-slate-500 text-[11px] mt-0.5">Enrolled since: {viewProfileStudent.enrollmentDate}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            {/* Box 1: Placement details */}
            <div className="space-y-3.5 text-xs">
              <h4 className="font-bold text-slate-100 uppercase tracking-wider font-mono text-[10px] text-emerald-400">PLACEMENT & CONTACT</h4>
              <div className="space-y-2.5 text-slate-300">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-slate-500" />
                  <span>Class: <strong>{classes.find(c => c.id === viewProfileStudent.classId)?.name || 'Unassigned'}</strong></span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-slate-500" />
                  <span>{viewProfileStudent.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-500" />
                  <span>{viewProfileStudent.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-500" />
                  <span>{viewProfileStudent.address}</span>
                </div>
              </div>
            </div>

            {/* Box 2: Guardian Details */}
            <div className="space-y-3.5 text-xs">
              <h4 className="font-bold text-slate-100 uppercase tracking-wider font-mono text-[10px] text-emerald-400">GUARDIAN PROFILE</h4>
              <div className="space-y-2.5 text-slate-300">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-slate-500" />
                  <span>Name: <strong>{viewProfileStudent.guardianName}</strong></span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-500" />
                  <span>Contact: {viewProfileStudent.guardianPhone}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] font-mono block">DATE OF BIRTH / GENDER</span>
                  <span className="text-slate-300 mt-1 block">{viewProfileStudent.dateOfBirth} ({viewProfileStudent.gender})</span>
                </div>
              </div>
            </div>

            {/* Box 3: Attendance Analytics */}
            <div className="space-y-3.5 text-xs">
              <h4 className="font-bold text-slate-100 uppercase tracking-wider font-mono text-[10px] text-emerald-400">ATTENDANCE INSIGHT</h4>
              <div>
                <span className="text-3xl font-bold text-white">{calculateStudentAttendance(viewProfileStudent.id)}%</span>
                <span className="text-slate-500 font-mono text-[10px] block mt-0.5">Average Academic Presence Rate</span>
                <div className="w-full bg-slate-950 border border-slate-850 h-2 rounded-full mt-2 overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-full rounded-full transition-all" 
                    style={{ width: `${calculateStudentAttendance(viewProfileStudent.id)}%` }} 
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-2.5 leading-relaxed">
                  Based on recent historical check-ins loaded on system databases.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Directory Filter Panel */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between bg-slate-900 p-4 rounded-xl border border-slate-800">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search students by name, admission no, or email..."
            className="w-full bg-slate-950 border border-slate-800 text-slate-100 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex gap-2 shrink-0">
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3 text-xs focus:ring-1 focus:ring-emerald-500"
          >
            <option value="all">All Classes</option>
            {classes.map(cls => (
              <option key={cls.id} value={cls.id}>{cls.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Directory Records: Fully adaptive list */}
      <div className="space-y-3">
        {filteredStudents.length === 0 ? (
          <div className="text-center py-12 bg-slate-900 border border-slate-800 rounded-2xl">
            <GraduationCap className="w-12 h-12 text-slate-600 mx-auto mb-2" />
            <p className="text-sm text-slate-400 font-semibold">No students match your active filters.</p>
            <p className="text-xs text-slate-600 mt-0.5">Refine your search parameters or check unassigned tags.</p>
          </div>
        ) : (
          <>
            {/* Desktop View Table: Shown on Medium Screens & Up */}
            <div className="hidden md:block overflow-x-auto bg-slate-900 border border-slate-800 rounded-2xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-mono tracking-wider text-[10px] uppercase font-bold">
                    <th className="p-4">Admission No</th>
                    <th className="p-4">Student Name</th>
                    <th className="p-4">Assigned Class</th>
                    <th className="p-4">Guardian Contact</th>
                    <th className="p-4">Presence Rate</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {filteredStudents.map((stud) => {
                    const matchedClass = classes.find(c => c.id === stud.classId);
                    const attRate = calculateStudentAttendance(stud.id);
                    return (
                      <tr key={stud.id} className="hover:bg-slate-850/50 transition-colors">
                        <td className="p-4 font-mono font-bold text-slate-200">{stud.admissionNo}</td>
                        <td className="p-4 font-sans font-semibold text-white">{stud.name}</td>
                        <td className="p-4">
                          <span className="font-bold text-slate-300">{matchedClass?.name || 'Unassigned'}</span>
                        </td>
                        <td className="p-4 text-slate-400">
                          <p>{stud.guardianName}</p>
                          <p className="text-[10px] font-mono mt-0.5">{stud.guardianPhone}</p>
                        </td>
                        <td className="p-4">
                          <span className={`font-bold ${attRate >= 85 ? 'text-emerald-400' : attRate >= 70 ? 'text-amber-400' : 'text-rose-400'}`}>
                            {attRate}%
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] uppercase font-mono font-bold ${
                            stud.status === 'Active' 
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                              : stud.status === 'Suspended'
                              ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                              : 'bg-slate-800 text-slate-400'
                          }`}>
                            {stud.status}
                          </span>
                        </td>
                        <td className="p-4 text-right flex items-center justify-end gap-2 h-full py-4.5">
                          <button
                            onClick={() => setViewProfileStudent(stud)}
                            className="p-1.5 bg-slate-950 text-slate-400 hover:text-white rounded-lg border border-slate-850 transition-colors"
                            title="Open Profile Folder"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {canEdit && (
                            <>
                              <button
                                onClick={() => handleOpenEdit(stud)}
                                className="p-1.5 bg-slate-950 text-slate-400 hover:text-white rounded-lg border border-slate-850 transition-colors"
                                title="Edit Record"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDelete(stud)}
                                className="p-1.5 bg-slate-950 text-rose-500 hover:text-rose-400 rounded-lg border border-slate-850 hover:border-rose-950/40 transition-colors"
                                title="Delete Record"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards List: Shown on Touch/Small Screens */}
            <div className="grid grid-cols-1 gap-3.5 md:hidden">
              {filteredStudents.map((stud) => {
                const matchedClass = classes.find(c => c.id === stud.classId);
                const attRate = calculateStudentAttendance(stud.id);
                return (
                  <div 
                    key={stud.id} 
                    className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3 flex flex-col justify-between"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-mono bg-slate-950 text-slate-400 border border-slate-850 px-2 py-0.5 rounded-md font-bold">
                          {stud.admissionNo}
                        </span>
                        <h4 className="text-sm font-sans font-bold text-white mt-1">{stud.name}</h4>
                        <p className="text-xs text-slate-400 mt-0.5 font-semibold">
                          Grade: {matchedClass?.name || 'Unassigned'}
                        </p>
                      </div>
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] uppercase font-mono font-bold ${
                        stud.status === 'Active' 
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}>
                        {stud.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-950/50 p-2.5 rounded-xl border border-slate-850">
                      <div>
                        <span className="text-slate-500 block">Parent/Guardian</span>
                        <span className="text-slate-300 font-medium truncate block">{stud.guardianName}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Presence Rate</span>
                        <span className={`font-bold block ${attRate >= 85 ? 'text-emerald-400' : 'text-amber-400'}`}>
                          {attRate}%
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-800/60 flex justify-end gap-2">
                      <button
                        onClick={() => setViewProfileStudent(stud)}
                        className="p-2 bg-slate-950 text-slate-300 hover:text-white rounded-xl border border-slate-850 flex items-center gap-1 text-xs"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Records</span>
                      </button>
                      {canEdit && (
                        <>
                          <button
                            onClick={() => handleOpenEdit(stud)}
                            className="p-2 bg-slate-950 text-slate-300 hover:text-white rounded-xl border border-slate-850 text-xs"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(stud)}
                            className="p-2 bg-slate-950 text-rose-500 hover:bg-rose-950/30 rounded-xl border border-slate-850 text-xs"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
