/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Briefcase, 
  Search, 
  Plus, 
  Edit2, 
  Trash2, 
  BookOpen, 
  Calendar, 
  Phone, 
  Mail, 
  GraduationCap, 
  ShieldAlert, 
  UserCheck, 
  CheckCircle2, 
  X,
  Link2,
  Trash
} from 'lucide-react';
import { Teacher, Class, Subject, ClassAssignment, UserRole } from '../types';

interface TeacherManagementProps {
  teachers: Teacher[];
  classes: Class[];
  subjects: Subject[];
  assignments: ClassAssignment[];
  userRole: UserRole;
  onAddTeacher: (teacher: Teacher) => void;
  onUpdateTeacher: (teacher: Teacher) => void;
  onDeleteTeacher: (teacherId: string) => void;
  onAddAssignment: (assignment: ClassAssignment) => void;
  onDeleteAssignment: (assignmentId: string) => void;
  onLogActivity: (action: string, details: string) => void;
}

export default function TeacherManagement({
  teachers,
  classes,
  subjects,
  assignments,
  userRole,
  onAddTeacher,
  onUpdateTeacher,
  onDeleteTeacher,
  onAddAssignment,
  onDeleteAssignment,
  onLogActivity
}: TeacherManagementProps) {
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modals / Actions states
  const [activeFormMode, setActiveFormMode] = useState<'none' | 'add' | 'edit'>('none');
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [manageAssignmentTeacher, setManageAssignmentTeacher] = useState<Teacher | null>(null);

  // Form State: Teacher
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formQualification, setFormQualification] = useState('');
  const [formStatus, setFormStatus] = useState<'Active' | 'On Leave'>('Active');
  const [formGender, setFormGender] = useState<'Male' | 'Female'>('Female');
  const [formError, setFormError] = useState('');

  // Form State: Class Assignment Mapping
  const [assignClassId, setAssignClassId] = useState('');
  const [assignSubjectId, setAssignSubjectId] = useState('');
  const [assignError, setAssignError] = useState('');

  const canEdit = userRole === 'School Admin';

  const resetForm = () => {
    setFormName('');
    setFormEmail('');
    setFormPhone('');
    setFormQualification('');
    setFormStatus('Active');
    setFormGender('Female');
    setFormError('');
  };

  const handleOpenAdd = () => {
    resetForm();
    setActiveFormMode('add');
    setSelectedTeacher(null);
  };

  const handleOpenEdit = (teacher: Teacher) => {
    resetForm();
    setSelectedTeacher(teacher);
    setFormName(teacher.name);
    setFormEmail(teacher.email);
    setFormPhone(teacher.phone);
    setFormQualification(teacher.qualification);
    setFormStatus(teacher.status);
    setFormGender(teacher.gender);
    setActiveFormMode('edit');
  };

  const handleDeleteTeacher = (teacher: Teacher) => {
    if (!canEdit) {
      alert("Only Administrators can modify staff records.");
      return;
    }
    if (confirm(`Are you sure you want to permanently delete teacher ${teacher.name} and remove all class loads?`)) {
      onDeleteTeacher(teacher.id);
      onLogActivity('Deleted Teacher', `Permanently removed teacher: ${teacher.name} (${teacher.employeeNo}).`);
      if (manageAssignmentTeacher?.id === teacher.id) {
        setManageAssignmentTeacher(null);
      }
    }
  };

  const handleSubmitTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formName.trim() || !formEmail.trim() || !formPhone.trim() || !formQualification.trim()) {
      setFormError('Please fill out all required fields.');
      return;
    }

    if (activeFormMode === 'add') {
      const newTeacher: Teacher = {
        id: `T${Math.floor(1000 + Math.random() * 9000)}`,
        employeeNo: `EMP-2026-${Math.floor(10 + Math.random() * 90)}`,
        name: formName.trim(),
        email: formEmail.trim(),
        phone: formPhone.trim(),
        qualification: formQualification.trim(),
        status: formStatus,
        joiningDate: new Date().toISOString().split('T')[0],
        gender: formGender
      };
      onAddTeacher(newTeacher);
      onLogActivity('Created Teacher', `Added new faculty member: ${newTeacher.name} (${newTeacher.employeeNo}).`);
    } else if (activeFormMode === 'edit' && selectedTeacher) {
      const updatedTeacher: Teacher = {
        ...selectedTeacher,
        name: formName.trim(),
        email: formEmail.trim(),
        phone: formPhone.trim(),
        qualification: formQualification.trim(),
        status: formStatus,
        gender: formGender
      };
      onUpdateTeacher(updatedTeacher);
      onLogActivity('Updated Teacher', `Updated faculty profile for ${updatedTeacher.name} (${updatedTeacher.employeeNo}).`);
    }

    setActiveFormMode('none');
    resetForm();
  };

  // Class Load Assignment Handlers
  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    setAssignError('');

    if (!manageAssignmentTeacher) return;
    if (!assignClassId || !assignSubjectId) {
      setAssignError('Please select both a class and a subject.');
      return;
    }

    // Check duplicate assignment
    const isDuplicate = assignments.some(
      as => as.classId === assignClassId && as.subjectId === assignSubjectId
    );

    if (isDuplicate) {
      setAssignError('An active teacher is already mapped to this Subject in this Class.');
      return;
    }

    const newAs: ClassAssignment = {
      id: `AS${Math.floor(1000 + Math.random() * 9000)}`,
      classId: assignClassId,
      subjectId: assignSubjectId,
      teacherId: manageAssignmentTeacher.id
    };

    onAddAssignment(newAs);
    
    const matchedClass = classes.find(c => c.id === assignClassId);
    const matchedSub = subjects.find(s => s.id === assignSubjectId);
    onLogActivity('Assigned Teacher', `Assigned ${manageAssignmentTeacher.name} to teach ${matchedSub?.name} in ${matchedClass?.name}.`);

    // Reset selectors
    setAssignClassId('');
    setAssignSubjectId('');
  };

  const handleRemoveAssignment = (asId: string, className: string, subName: string) => {
    if (!canEdit) return;
    if (confirm(`Remove assignment for ${subName} in ${className}?`)) {
      onDeleteAssignment(asId);
      onLogActivity('Unassigned Teacher', `Removed class load assignment from faculty member.`);
    }
  };

  // Search filter
  const filteredTeachers = teachers.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.qualification.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.employeeNo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl lg:text-2xl font-sans font-bold text-white tracking-tight">Teacher Management</h2>
          <p className="text-slate-400 text-xs lg:text-sm mt-0.5">Manage faculty profiles, employee details, and map teachers to core classes & course subjects.</p>
        </div>
        {canEdit && activeFormMode === 'none' && (
          <button
            id="btn-add-teacher-trigger"
            onClick={handleOpenAdd}
            className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-md self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add Faculty Teacher</span>
          </button>
        )}
      </div>

      {/* Teacher Add/Edit Overlay */}
      {activeFormMode !== 'none' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 lg:p-6 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-800/60">
            <h3 className="font-sans font-bold text-slate-100 text-sm lg:text-base">
              {activeFormMode === 'add' ? 'Admit New Faculty Profile' : `Edit Faculty Profile: ${selectedTeacher?.employeeNo}`}
            </h3>
            <button 
              onClick={() => setActiveFormMode('none')} 
              className="text-xs text-slate-500 hover:text-slate-300 font-medium"
            >
              Cancel
            </button>
          </div>

          {formError && (
            <div className="flex items-start gap-2.5 p-3 bg-rose-950/40 border border-rose-900/30 rounded-xl text-rose-400 text-xs font-medium">
              <ShieldAlert className="w-4.5 h-4.5 shrink-0 text-rose-400" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmitTeacher} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-400 font-bold mb-1">Full Name *</label>
              <input
                type="text"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. Prof. Amina Warsame"
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3.5 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 font-bold mb-1">Professional Qualification *</label>
              <input
                type="text"
                value={formQualification}
                onChange={(e) => setFormQualification(e.target.value)}
                placeholder="e.g. M.Sc. in Physics & Chemistry"
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3.5 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 font-bold mb-1">Email Address *</label>
              <input
                type="email"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                placeholder="amina.w@dugsiplus.com"
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3.5 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 font-bold mb-1">Phone Number *</label>
              <input
                type="text"
                value={formPhone}
                onChange={(e) => setFormPhone(e.target.value)}
                placeholder="e.g. +252 61 555 1234"
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3.5 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 font-bold mb-1">Gender</label>
              <select
                value={formGender}
                onChange={(e) => setFormGender(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3 text-xs focus:ring-1 focus:ring-emerald-500"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 font-bold mb-1">Employment Status</label>
              <select
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3 text-xs focus:ring-1 focus:ring-emerald-500"
              >
                <option value="Active">Active Duty</option>
                <option value="On Leave">On Leave</option>
              </select>
            </div>

            <div className="md:col-span-2 pt-3 border-t border-slate-800/60 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveFormMode('none')}
                className="bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-bold px-4 py-2 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btn-save-teacher"
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-5 py-2 rounded-xl transition-colors"
              >
                Save Faculty File
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Class Load Assignments Modal/Box (Enables assigning teachers to classes and subjects) */}
      {manageAssignmentTeacher && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 lg:p-6 space-y-5 relative">
          <button 
            id="btn-close-assignment-modal"
            onClick={() => setManageAssignmentTeacher(null)}
            className="absolute top-4 right-4 p-1.5 bg-slate-950 hover:bg-slate-850 rounded-lg text-slate-400 hover:text-white border border-slate-850"
            title="Close Assign Editor"
          >
            <X className="w-4 h-4" />
          </button>

          <div>
            <span className="text-[10px] font-mono tracking-wider uppercase text-emerald-400 font-bold">Class Load & Subject Map Editor</span>
            <h3 className="text-base lg:text-lg font-sans font-bold text-white mt-0.5">
              Course Assignments: {manageAssignmentTeacher.name}
            </h3>
            <p className="text-xs text-slate-400 font-mono mt-0.5">Faculty Serial No: {manageAssignmentTeacher.employeeNo}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Current Active Loads */}
            <div className="lg:col-span-7 space-y-3">
              <h4 className="text-xs font-bold text-slate-200 font-mono uppercase tracking-wider">Active Course Load Assignments</h4>
              
              {assignments.filter(as => as.teacherId === manageAssignmentTeacher.id).length === 0 ? (
                <div className="p-5 bg-slate-950/65 rounded-xl border border-slate-850 text-center text-slate-500 text-xs">
                  This teacher currently has no active teaching loads assigned. Use the form on the right to assign them.
                </div>
              ) : (
                <div className="space-y-2 max-h-[220px] overflow-y-auto custom-scrollbar">
                  {assignments
                    .filter(as => as.teacherId === manageAssignmentTeacher.id)
                    .map((as) => {
                      const matchedClass = classes.find(c => c.id === as.classId);
                      const matchedSub = subjects.find(s => s.id === as.subjectId);
                      return (
                        <div 
                          key={as.id} 
                          className="flex items-center justify-between p-3 bg-slate-950 border border-slate-850 rounded-xl text-xs hover:border-slate-800"
                        >
                          <div>
                            <p className="font-bold text-slate-200">{matchedSub?.name || 'Unknown Subject'}</p>
                            <p className="text-slate-400 text-[10px] mt-0.5">Class: {matchedClass?.name || 'Unknown Class'}</p>
                          </div>
                          {canEdit && (
                            <button
                              onClick={() => handleRemoveAssignment(as.id, matchedClass?.name || '', matchedSub?.name || '')}
                              className="p-1.5 text-rose-500 hover:text-rose-400 hover:bg-rose-950/20 rounded-lg transition-colors border border-transparent hover:border-rose-900/30"
                              title="Delete Assignment Mapping"
                            >
                              <Trash className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}
            </div>

            {/* Right: Map Creator Form */}
            {canEdit && (
              <div className="lg:col-span-5 bg-slate-950/45 p-4 rounded-xl border border-slate-850 space-y-3">
                <h4 className="text-xs font-bold text-slate-200 font-mono uppercase tracking-wider flex items-center gap-1">
                  <Link2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Assign Class & Subject</span>
                </h4>

                {assignError && (
                  <p className="text-[10px] text-rose-400 bg-rose-950/30 border border-rose-900/20 p-2 rounded-lg font-medium">
                    {assignError}
                  </p>
                )}

                <form onSubmit={handleCreateAssignment} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block text-[11px] text-slate-400 font-bold mb-1">Target Class *</label>
                    <select
                      value={assignClassId}
                      onChange={(e) => setAssignClassId(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 text-white rounded-lg py-1.5 px-2.5 text-xs focus:ring-1 focus:ring-emerald-500"
                    >
                      <option value="">Select Class</option>
                      {classes.map(cls => (
                        <option key={cls.id} value={cls.id}>{cls.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 font-bold mb-1">Target Subject *</label>
                    <select
                      value={assignSubjectId}
                      onChange={(e) => setAssignSubjectId(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 text-white rounded-lg py-1.5 px-2.5 text-xs focus:ring-1 focus:ring-emerald-500"
                    >
                      <option value="">Select Subject</option>
                      {subjects.map(sub => (
                        <option key={sub.id} value={sub.id}>{sub.name} ({sub.code})</option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    id="btn-assign-load"
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2 rounded-xl transition-all shadow-md active:translate-y-px"
                  >
                    Save Course Link
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Control panel & filters */}
      <div className="flex gap-3 items-center bg-slate-900 p-4 rounded-xl border border-slate-800">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search teachers by name, credentials, or employee serial..."
            className="w-full bg-slate-950 border border-slate-800 text-slate-100 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Teachers Directory */}
      <div className="space-y-4">
        {filteredTeachers.length === 0 ? (
          <div className="text-center py-12 bg-slate-900 border border-slate-800 rounded-2xl">
            <Briefcase className="w-12 h-12 text-slate-600 mx-auto mb-2" />
            <p className="text-sm text-slate-400 font-semibold">No teachers found matching search parameters.</p>
          </div>
        ) : (
          <>
            {/* Desktop View Table */}
            <div className="hidden md:block overflow-x-auto bg-slate-900 border border-slate-800 rounded-2xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-mono tracking-wider text-[10px] uppercase font-bold">
                    <th className="p-4">Faculty ID</th>
                    <th className="p-4">Teacher Name</th>
                    <th className="p-4">Qualification Degree</th>
                    <th className="p-4">Active Course Loads</th>
                    <th className="p-4">Contact Info</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {filteredTeachers.map((teach) => {
                    const activeLoadsCount = assignments.filter(as => as.teacherId === teach.id).length;
                    return (
                      <tr key={teach.id} className="hover:bg-slate-850/50 transition-colors">
                        <td className="p-4 font-mono font-bold text-slate-200">{teach.employeeNo}</td>
                        <td className="p-4">
                          <p className="font-sans font-semibold text-white">{teach.name}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">Faculty Member since {teach.joiningDate}</p>
                        </td>
                        <td className="p-4 font-medium text-slate-300">{teach.qualification}</td>
                        <td className="p-4">
                          <button
                            onClick={() => setManageAssignmentTeacher(teach)}
                            className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 px-2.5 py-1 rounded-lg border border-emerald-500/20 transition-all font-mono font-semibold text-[10px]"
                          >
                            {activeLoadsCount} Course Maps
                          </button>
                        </td>
                        <td className="p-4 text-slate-400 space-y-0.5">
                          <p className="truncate max-w-[150px]">{teach.email}</p>
                          <p className="text-[10px] font-mono">{teach.phone}</p>
                        </td>
                        <td className="p-4 text-right flex items-center justify-end gap-2 py-5.5">
                          <button
                            onClick={() => setManageAssignmentTeacher(teach)}
                            className="p-1.5 bg-slate-950 text-emerald-400 hover:text-white rounded-lg border border-slate-850 hover:border-emerald-900 transition-colors"
                            title="Assign Subjects / Classes"
                          >
                            <Link2 className="w-3.5 h-3.5" />
                          </button>
                          {canEdit && (
                            <>
                              <button
                                onClick={() => handleOpenEdit(teach)}
                                className="p-1.5 bg-slate-950 text-slate-400 hover:text-white rounded-lg border border-slate-850 transition-colors"
                                title="Edit Record"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteTeacher(teach)}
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

            {/* Mobile View Card Grid */}
            <div className="grid grid-cols-1 gap-3.5 md:hidden">
              {filteredTeachers.map((teach) => {
                const activeLoadsCount = assignments.filter(as => as.teacherId === teach.id).length;
                return (
                  <div 
                    key={teach.id} 
                    className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3 flex flex-col justify-between"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-mono bg-slate-950 text-slate-400 border border-slate-850 px-2 py-0.5 rounded-md font-bold">
                          {teach.employeeNo}
                        </span>
                        <h4 className="text-sm font-sans font-bold text-white mt-1">{teach.name}</h4>
                        <p className="text-xs text-slate-400 mt-0.5">{teach.qualification}</p>
                      </div>
                      <span className="bg-emerald-500/10 text-emerald-400 px-2.5 py-0.5 border border-emerald-500/20 text-[9px] uppercase font-mono font-bold rounded-full">
                        {teach.status}
                      </span>
                    </div>

                    <div className="text-[11px] bg-slate-950/50 p-2.5 rounded-xl border border-slate-850 space-y-1 text-slate-300 font-medium">
                      <p className="truncate">Email: {teach.email}</p>
                      <p>Phone: {teach.phone}</p>
                    </div>

                    <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between">
                      <button
                        onClick={() => setManageAssignmentTeacher(teach)}
                        className="bg-slate-950 hover:bg-slate-850 text-emerald-400 text-[10px] font-mono font-bold px-2.5 py-1.5 rounded-lg border border-slate-850"
                      >
                        {activeLoadsCount} Course Loads
                      </button>

                      <div className="flex gap-1.5">
                        <button
                          onClick={() => setManageAssignmentTeacher(teach)}
                          className="p-1.5 bg-slate-950 text-emerald-400 rounded-lg border border-slate-850 text-xs"
                          title="Assign Subjects/Classes"
                        >
                          <Link2 className="w-3.5 h-3.5" />
                        </button>
                        {canEdit && (
                          <>
                            <button
                              onClick={() => handleOpenEdit(teach)}
                              className="p-1.5 bg-slate-950 text-slate-300 rounded-lg border border-slate-850 text-xs"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteTeacher(teach)}
                              className="p-1.5 bg-slate-950 text-rose-500 rounded-lg border border-slate-850 text-xs"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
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
