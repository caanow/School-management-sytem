/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  BookOpen, 
  School, 
  Plus, 
  Edit2, 
  Trash2, 
  Users, 
  MapPin, 
  Calendar, 
  Layers, 
  ShieldAlert,
  Hash
} from 'lucide-react';
import { Class, Subject, Student, ClassAssignment, Teacher, UserRole } from '../types';

interface ClassSubjectManagementProps {
  classes: Class[];
  subjects: Subject[];
  students: Student[];
  assignments: ClassAssignment[];
  teachers: Teacher[];
  userRole: UserRole;
  onAddClass: (newClass: Class) => void;
  onUpdateClass: (updatedClass: Class) => void;
  onDeleteClass: (classId: string) => void;
  onAddSubject: (newSubject: Subject) => void;
  onUpdateSubject: (updatedSubject: Subject) => void;
  onDeleteSubject: (subjectId: string) => void;
  onLogActivity: (action: string, details: string) => void;
}

export default function ClassSubjectManagement({
  classes,
  subjects,
  students,
  assignments,
  teachers,
  userRole,
  onAddClass,
  onUpdateClass,
  onDeleteClass,
  onAddSubject,
  onUpdateSubject,
  onDeleteSubject,
  onLogActivity
}: ClassSubjectManagementProps) {
  const [activeSubTab, setActiveSubTab] = useState<'classes' | 'subjects'>('classes');

  // Form states: Class
  const [isClassFormOpen, setIsClassFormOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const [classFormName, setClassFormName] = useState('');
  const [classFormRoom, setClassFormRoom] = useState('');
  const [classFormCapacity, setClassFormCapacity] = useState(25);
  const [classError, setClassError] = useState('');

  // Form states: Subject
  const [isSubjectFormOpen, setIsSubjectFormOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [subFormName, setSubFormName] = useState('');
  const [subFormCode, setSubFormCode] = useState('');
  const [subError, setSubError] = useState('');

  const canEdit = userRole === 'School Admin';

  // Classes handlers
  const handleSaveClass = (e: React.FormEvent) => {
    e.preventDefault();
    setClassError('');

    if (!classFormName.trim() || !classFormRoom.trim() || !classFormCapacity) {
      setClassError('All fields are required.');
      return;
    }

    if (editingClass) {
      const updated: Class = {
        ...editingClass,
        name: classFormName.trim(),
        room: classFormRoom.trim(),
        capacity: Number(classFormCapacity)
      };
      onUpdateClass(updated);
      onLogActivity('Updated Class', `Modified room and seating capacity for Grade: ${updated.name}.`);
      setEditingClass(null);
    } else {
      const newCls: Class = {
        id: `CL${Math.floor(1000 + Math.random() * 9000)}`,
        name: classFormName.trim(),
        room: classFormRoom.trim(),
        capacity: Number(classFormCapacity)
      };
      onAddClass(newCls);
      onLogActivity('Created Class', `Created new classroom setup: ${newCls.name} in ${newCls.room}.`);
    }

    setClassFormName('');
    setClassFormRoom('');
    setClassFormCapacity(25);
    setIsClassFormOpen(false);
  };

  const startEditClass = (cls: Class) => {
    setEditingClass(cls);
    setClassFormName(cls.name);
    setClassFormRoom(cls.room);
    setClassFormCapacity(cls.capacity);
    setIsClassFormOpen(true);
  };

  const handleDeleteClass = (cls: Class) => {
    if (!canEdit) return;
    const enrolledCount = students.filter(s => s.classId === cls.id).length;
    if (enrolledCount > 0) {
      alert(`Cannot delete class ${cls.name} because it has ${enrolledCount} active students assigned to it. Re-assign them first.`);
      return;
    }

    if (confirm(`Are you sure you want to delete class room ${cls.name}?`)) {
      onDeleteClass(cls.id);
      onLogActivity('Deleted Class', `Removed classroom setup for ${cls.name}.`);
    }
  };

  // Subjects handlers
  const handleSaveSubject = (e: React.FormEvent) => {
    e.preventDefault();
    setSubError('');

    if (!subFormName.trim() || !subFormCode.trim()) {
      setSubError('All fields are required.');
      return;
    }

    if (editingSubject) {
      const updated: Subject = {
        ...editingSubject,
        name: subFormName.trim(),
        code: subFormCode.trim().toUpperCase()
      };
      onUpdateSubject(updated);
      onLogActivity('Updated Subject', `Modified course subject registry: ${updated.name} (${updated.code}).`);
      setEditingSubject(null);
    } else {
      const newSub: Subject = {
        id: `SUB${Math.floor(1000 + Math.random() * 9000)}`,
        name: subFormName.trim(),
        code: subFormCode.trim().toUpperCase()
      };
      onAddSubject(newSub);
      onLogActivity('Created Subject', `Registered new course subject to academy database: ${newSub.name} (${newSub.code}).`);
    }

    setSubFormName('');
    setSubFormCode('');
    setIsSubjectFormOpen(false);
  };

  const startEditSubject = (sub: Subject) => {
    setEditingSubject(sub);
    setSubFormName(sub.name);
    setSubFormCode(sub.code);
    setIsSubjectFormOpen(true);
  };

  const handleDeleteSubject = (sub: Subject) => {
    if (!canEdit) return;
    const hasAssignments = assignments.some(as => as.subjectId === sub.id);
    if (hasAssignments) {
      alert(`Cannot delete ${sub.name} because it has active Class-Teacher links mapping to it. Delete those assignments first.`);
      return;
    }

    if (confirm(`Permanently delete subject ${sub.name} (${sub.code}) from registry?`)) {
      onDeleteSubject(sub.id);
      onLogActivity('Deleted Subject', `Removed course subject: ${sub.name} (${sub.code}).`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl lg:text-2xl font-sans font-bold text-white tracking-tight">Classes & Subjects</h2>
          <p className="text-slate-400 text-xs lg:text-sm mt-0.5">Manage academic grades, classrooms, seating ceilings, and the institutional subject curriculum.</p>
        </div>

        {/* Tab switcher */}
        <div className="bg-slate-900 p-1 rounded-xl border border-slate-800 flex gap-1 self-start md:self-auto shrink-0">
          <button
            onClick={() => setActiveSubTab('classes')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeSubTab === 'classes' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <School className="w-3.5 h-3.5" />
            <span>School Classes</span>
          </button>
          <button
            onClick={() => setActiveSubTab('subjects')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeSubTab === 'subjects' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Course Subjects</span>
          </button>
        </div>
      </div>

      {/* SUBTAB CONTENT: CLASSES */}
      {activeSubTab === 'classes' && (
        <div className="space-y-6">
          {/* Action trigger & Header details */}
          <div className="flex justify-between items-center bg-slate-900 p-4 rounded-xl border border-slate-800">
            <span className="text-xs text-slate-400 font-medium">Currently active grade classes are listed below.</span>
            {canEdit && !isClassFormOpen && (
              <button
                onClick={() => { setIsClassFormOpen(true); setEditingClass(null); setClassFormName(''); setClassFormRoom(''); }}
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3.5 py-1.5 rounded-xl flex items-center gap-1 shadow-md transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Class</span>
              </button>
            )}
          </div>

          {/* Class creation overlay */}
          {isClassFormOpen && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-slate-800/60">
                <h3 className="font-sans font-bold text-slate-100 text-sm">
                  {editingClass ? `Edit Class: ${editingClass.name}` : 'Setup New Academic Class'}
                </h3>
                <button 
                  onClick={() => setIsClassFormOpen(false)} 
                  className="text-xs text-slate-500 hover:text-slate-300 font-medium"
                >
                  Cancel
                </button>
              </div>

              {classError && (
                <div className="flex items-start gap-2.5 p-3 bg-rose-950/40 border border-rose-900/30 rounded-xl text-rose-400 text-xs font-medium">
                  <ShieldAlert className="w-4.5 h-4.5 shrink-0 text-rose-400" />
                  <span>{classError}</span>
                </div>
              )}

              <form onSubmit={handleSaveClass} className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Class Name *</label>
                  <input
                    type="text"
                    value={classFormName}
                    onChange={(e) => setClassFormName(e.target.value)}
                    placeholder="e.g. Grade 10-A"
                    className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Room Allocation / Venue *</label>
                  <input
                    type="text"
                    value={classFormRoom}
                    onChange={(e) => setClassFormRoom(e.target.value)}
                    placeholder="e.g. Block A - Room 102"
                    className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Student Capacity Limit *</label>
                  <input
                    type="number"
                    value={classFormCapacity}
                    onChange={(e) => setClassFormCapacity(Number(e.target.value))}
                    min="5"
                    max="100"
                    className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3 focus:outline-none font-mono"
                  />
                </div>

                <div className="md:col-span-3 pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsClassFormOpen(false)}
                    className="bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold px-4 py-1.5 rounded-xl transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    id="btn-save-class"
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 py-1.5 rounded-xl transition-colors"
                  >
                    Save Classroom
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Grid of Classes bento-cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {classes.map((cls) => {
              const enrolledStudents = students.filter(s => s.classId === cls.id);
              const classSubjects = assignments
                .filter(as => as.classId === cls.id)
                .map(as => {
                  const subjectObj = subjects.find(s => s.id === as.subjectId);
                  const teacherObj = teachers.find(t => t.id === as.teacherId);
                  return {
                    name: subjectObj?.name || 'Unknown Subject',
                    code: subjectObj?.code || '',
                    teacher: teacherObj?.name || 'Unassigned Teacher'
                  };
                });

              return (
                <div 
                  key={cls.id} 
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between hover:border-slate-700 transition-all space-y-4"
                >
                  <div className="space-y-3.5">
                    {/* Top Row: Icon + Class Name */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/10 shrink-0">
                          <School className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-sans font-bold text-white leading-tight">{cls.name}</h4>
                          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Room: {cls.room}</span>
                        </div>
                      </div>

                      {canEdit && (
                        <div className="flex gap-1 bg-slate-950 p-1 rounded-lg border border-slate-850 shrink-0">
                          <button
                            onClick={() => startEditClass(cls)}
                            className="p-1 text-slate-400 hover:text-white rounded-md transition-colors"
                            title="Edit Classroom Details"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteClass(cls)}
                            className="p-1 text-rose-500 hover:text-rose-400 rounded-md transition-colors"
                            title="Delete Room Class"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Class Stats info */}
                    <div className="flex items-center gap-4 py-2.5 px-3 bg-slate-950 rounded-xl text-xs border border-slate-850">
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <Users className="w-4 h-4 text-slate-500" />
                        <span>Enrolled: <strong>{enrolledStudents.length}/{cls.capacity}</strong></span>
                      </div>
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-800" />
                      <div className="text-slate-400 font-mono text-[11px]">
                        Seat Usage: {Math.round((enrolledStudents.length / cls.capacity) * 100)}%
                      </div>
                    </div>

                    {/* Mapped Subjects taught in this class */}
                    <div className="space-y-2 pt-1">
                      <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider block">Assigned Subjects</span>
                      {classSubjects.length === 0 ? (
                        <p className="text-[11px] text-slate-600 italic">No course subjects mapped to this class yet.</p>
                      ) : (
                        <div className="space-y-1.5 max-h-[110px] overflow-y-auto custom-scrollbar pr-1">
                          {classSubjects.map((sub, idx) => (
                            <div key={idx} className="bg-slate-950/40 p-2 rounded-lg text-[11px] border border-slate-850/40 leading-normal">
                              <div className="flex justify-between font-bold text-slate-300">
                                <span>{sub.name}</span>
                                <span className="text-slate-500 text-[10px] font-mono">{sub.code}</span>
                              </div>
                              <p className="text-slate-400 text-[10px] mt-0.5 font-semibold">Taught by: {sub.teacher}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Seat occupancy level slider bar */}
                  <div className="space-y-1 border-t border-slate-850/60 pt-3">
                    <div className="flex justify-between text-[10px] font-mono text-slate-500">
                      <span>Room Capacity Utilization</span>
                      <span>{enrolledStudents.length} Students</span>
                    </div>
                    <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden">
                      <div 
                        className="bg-emerald-500 h-full rounded-full transition-all" 
                        style={{ width: `${Math.min(100, (enrolledStudents.length / cls.capacity) * 100)}%` }} 
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB CONTENT: COURSE SUBJECTS */}
      {activeSubTab === 'subjects' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-slate-900 p-4 rounded-xl border border-slate-800">
            <span className="text-xs text-slate-400 font-medium font-sans">Active subject registry containing general syllabus codes.</span>
            {canEdit && !isSubjectFormOpen && (
              <button
                onClick={() => { setIsSubjectFormOpen(true); setEditingSubject(null); setSubFormName(''); setSubFormCode(''); }}
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3.5 py-1.5 rounded-xl flex items-center gap-1 shadow-md transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Subject</span>
              </button>
            )}
          </div>

          {/* Subject form overlay */}
          {isSubjectFormOpen && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-slate-800/60">
                <h3 className="font-sans font-bold text-slate-100 text-sm">
                  {editingSubject ? `Edit Subject: ${editingSubject.code}` : 'Register New Course Subject'}
                </h3>
                <button 
                  onClick={() => setIsSubjectFormOpen(false)} 
                  className="text-xs text-slate-500 hover:text-slate-300 font-medium"
                >
                  Cancel
                </button>
              </div>

              {subError && (
                <div className="flex items-start gap-2.5 p-3 bg-rose-950/40 border border-rose-900/30 rounded-xl text-rose-400 text-xs font-medium">
                  <ShieldAlert className="w-4.5 h-4.5 shrink-0 text-rose-400" />
                  <span>{subError}</span>
                </div>
              )}

              <form onSubmit={handleSaveSubject} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Subject Name *</label>
                  <input
                    type="text"
                    value={subFormName}
                    onChange={(e) => setSubFormName(e.target.value)}
                    placeholder="e.g. Advanced Chemistry"
                    className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Course Code *</label>
                  <input
                    type="text"
                    value={subFormCode}
                    onChange={(e) => setSubFormCode(e.target.value)}
                    placeholder="e.g. CHEM105"
                    className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3 focus:outline-none font-mono"
                  />
                </div>

                <div className="md:col-span-2 pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsSubjectFormOpen(false)}
                    className="bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold px-4 py-1.5 rounded-xl transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    id="btn-save-subject"
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 py-1.5 rounded-xl transition-colors"
                  >
                    Save Subject
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Subjects Directory Grids */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {subjects.map((sub) => {
              const assignedClassesCount = assignments.filter(as => as.subjectId === sub.id).length;
              return (
                <div 
                  key={sub.id} 
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-4.5 flex flex-col justify-between hover:border-slate-700 transition-all space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/10 shrink-0">
                        <BookOpen className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-sans font-bold text-slate-100 leading-snug">{sub.name}</h4>
                        <span className="text-[10px] font-mono uppercase text-indigo-400 bg-indigo-500/10 border border-indigo-500/15 px-2 py-0.5 rounded-md font-bold mt-1 inline-block">
                          {sub.code}
                        </span>
                      </div>
                    </div>

                    {canEdit && (
                      <div className="flex gap-1 bg-slate-950 p-1 rounded-lg border border-slate-850 shrink-0">
                        <button
                          onClick={() => startEditSubject(sub)}
                          className="p-1 text-slate-400 hover:text-white rounded-md transition-colors"
                          title="Edit Subject Name"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteSubject(sub)}
                          className="p-1 text-rose-500 hover:text-rose-400 rounded-md transition-colors"
                          title="Delete Subject"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-850/65 flex justify-between items-center text-xs text-slate-400 font-mono">
                    <span>Curriculum Load</span>
                    <span className="text-slate-300 font-bold">{assignedClassesCount} Class Maps</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
