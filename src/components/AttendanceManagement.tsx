/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  CalendarCheck, 
  Calendar, 
  Search, 
  Plus, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  HelpCircle, 
  ShieldAlert, 
  Check, 
  User, 
  SlidersHorizontal,
  ChevronRight
} from 'lucide-react';
import { Attendance, Student, Class, User as UserType } from '../types';

interface AttendanceManagementProps {
  attendance: Attendance[];
  students: Student[];
  classes: Class[];
  currentUser: UserType;
  onSaveAttendance: (newLogs: Attendance[]) => void;
  onLogActivity: (action: string, details: string) => void;
}

export default function AttendanceManagement({
  attendance,
  students,
  classes,
  currentUser,
  onSaveAttendance,
  onLogActivity
}: AttendanceManagementProps) {
  const [activeTab, setActiveTab] = useState<'mark' | 'history'>('mark');

  // Mark state
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id || '');
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [markingLogs, setMarkingLogs] = useState<{ [studentId: string]: { status: Attendance['status']; remarks: string } }>({});
  const [saveSuccess, setSaveSuccess] = useState('');
  const [saveError, setSaveError] = useState('');

  // History state
  const [historyClassId, setHistoryClassId] = useState('all');
  const [historyDate, setHistoryDate] = useState(new Date().toISOString().split('T')[0]);
  const [historySearch, setHistorySearch] = useState('');

  // Auto-initialize marking logs when Class/Date changes
  useEffect(() => {
    if (!selectedClassId) return;

    // Filter students in the active class
    const classStudents = students.filter(s => s.classId === selectedClassId);
    
    // Check if logs already exist for this class & date
    const existingLogs = attendance.filter(a => a.classId === selectedClassId && a.date === attendanceDate);

    const initialMarks: typeof markingLogs = {};

    classStudents.forEach(student => {
      const match = existingLogs.find(a => a.studentId === student.id);
      initialMarks[student.id] = {
        status: match ? match.status : 'Present', // Default to Present
        remarks: match ? (match.remarks || '') : ''
      };
    });

    setMarkingLogs(initialMarks);
    setSaveSuccess('');
    setSaveError('');
  }, [selectedClassId, attendanceDate, attendance, students]);

  // Handle individual toggle status (Present -> Absent -> Late -> Excused)
  const handleMarkStatus = (studentId: string, status: Attendance['status']) => {
    setMarkingLogs(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        status
      }
    }));
  };

  const handleRemarkChange = (studentId: string, remarks: string) => {
    setMarkingLogs(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        remarks
      }
    }));
  };

  const handleSaveLogsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess('');
    setSaveError('');

    if (!selectedClassId) {
      setSaveError('Please select a class first.');
      return;
    }

    const classStudents = students.filter(s => s.classId === selectedClassId);
    if (classStudents.length === 0) {
      setSaveError('No students currently assigned to this class to mark.');
      return;
    }

    // Build the attendance records list
    const logsToSave: Attendance[] = classStudents.map(student => {
      const markInfo = markingLogs[student.id] || { status: 'Present', remarks: '' };
      return {
        id: `AT${Math.floor(10000 + Math.random() * 90000)}`, // Generate random ID or overwrite matching
        date: attendanceDate,
        studentId: student.id,
        classId: selectedClassId,
        status: markInfo.status,
        remarks: markInfo.remarks,
        markedBy: currentUser.name
      };
    });

    onSaveAttendance(logsToSave);

    const matchedClass = classes.find(c => c.id === selectedClassId);
    onLogActivity(
      'Attendance Saved', 
      `Logged attendance check-in for ${matchedClass?.name} on ${attendanceDate} (${logsToSave.length} students processed).`
    );

    setSaveSuccess('Attendance logs saved successfully to system database!');
    setTimeout(() => setSaveSuccess(''), 4000);
  };

  // Filter attendance logs for history lookup
  const filteredHistoryLogs = attendance.filter(log => {
    const matchedStudent = students.find(s => s.id === log.studentId);
    if (!matchedStudent) return false;

    const matchesClass = historyClassId === 'all' ? true : log.classId === historyClassId;
    const matchesDate = log.date === historyDate;
    const matchesSearch = matchedStudent.name.toLowerCase().includes(historySearch.toLowerCase()) || 
                          matchedStudent.admissionNo.toLowerCase().includes(historySearch.toLowerCase());

    return matchesClass && matchesDate && matchesSearch;
  });

  const getStatusBadgeStyles = (status: Attendance['status']) => {
    switch (status) {
      case 'Present':
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'Absent':
        return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
      case 'Late':
        return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      case 'Excused':
        return 'bg-sky-500/10 text-sky-400 border border-sky-500/20';
      default:
        return 'bg-slate-800 text-slate-300';
    }
  };

  const getStatusLabelText = (status: Attendance['status']) => {
    switch (status) {
      case 'Present': return 'P';
      case 'Absent': return 'A';
      case 'Late': return 'L';
      case 'Excused': return 'E';
    }
  };

  // Restricting standard students from entering marking screen
  const canMark = currentUser.role !== 'Student';

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl lg:text-2xl font-sans font-bold text-white tracking-tight">Attendance Manager</h2>
          <p className="text-slate-400 text-xs lg:text-sm mt-0.5">Mark daily presence registries, log late comments, and review historical archives.</p>
        </div>

        {/* Tab switchers */}
        <div className="bg-slate-900 p-1 rounded-xl border border-slate-800 flex gap-1 self-start md:self-auto shrink-0">
          {canMark && (
            <button
              onClick={() => setActiveTab('mark')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'mark' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <CalendarCheck className="w-4 h-4" />
              <span>Mark Attendance</span>
            </button>
          )}
          <button
            onClick={() => setActiveTab('history')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'history' || !canMark ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Attendance History Archive</span>
          </button>
        </div>
      </div>

      {/* TAB CONTENT: MARK ATTENDANCE */}
      {activeTab === 'mark' && canMark && (
        <div className="space-y-4">
          {/* Class Date Selector bar */}
          <form onSubmit={handleSaveLogsSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-900 p-4 rounded-xl border border-slate-800 items-end">
              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-400 font-bold mb-1.5">Select Class</label>
                <select
                  value={selectedClassId}
                  onChange={(e) => setSelectedClassId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 text-white rounded-xl py-2 px-3 text-xs focus:ring-1 focus:ring-emerald-500"
                >
                  {classes.map(cls => (
                    <option key={cls.id} value={cls.id}>{cls.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-400 font-bold mb-1.5">Check-In Date</label>
                <input
                  type="date"
                  value={attendanceDate}
                  onChange={(e) => setAttendanceDate(e.target.value)}
                  max={new Date().toISOString().split('T')[0]}
                  className="w-full bg-slate-950 border border-slate-850 text-white rounded-xl py-2 px-3 text-xs focus:ring-1 focus:ring-emerald-500 font-mono"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  id="btn-save-attendance-bulk"
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2 px-4 rounded-xl shadow-md transition-all active:translate-y-px"
                >
                  Save Attendance Logs
                </button>
              </div>
            </div>

            {/* Notifications */}
            {saveSuccess && (
              <div id="attendance-success" className="flex items-start gap-2.5 p-3.5 bg-emerald-950/40 border border-emerald-900/30 rounded-xl text-emerald-400 text-xs font-medium animate-pulse">
                <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
                <span>{saveSuccess}</span>
              </div>
            )}

            {saveError && (
              <div id="attendance-error" className="flex items-start gap-2.5 p-3.5 bg-rose-950/40 border border-rose-900/30 rounded-xl text-rose-400 text-xs font-medium">
                <ShieldAlert className="w-5 h-5 shrink-0 text-rose-400" />
                <span>{saveError}</span>
              </div>
            )}

            {/* Checklist of students */}
            <div className="space-y-3.5">
              <div className="flex justify-between items-center px-2">
                <span className="text-xs font-mono text-slate-500 uppercase font-bold">Class Enrollment Checklist</span>
                <span className="text-xs text-slate-400 font-sans">
                  Total Students: <strong>{students.filter(s => s.classId === selectedClassId).length}</strong>
                </span>
              </div>

              {students.filter(s => s.classId === selectedClassId).length === 0 ? (
                <div className="text-center py-12 bg-slate-900 border border-slate-800 rounded-2xl">
                  <User className="w-12 h-12 text-slate-600 mx-auto mb-2" />
                  <p className="text-sm text-slate-400 font-semibold">No students assigned to this class yet.</p>
                  <p className="text-xs text-slate-600 mt-0.5">Assign students to classes using the Student Directory first.</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {students
                    .filter(s => s.classId === selectedClassId)
                    .map((student) => {
                      const currentMark = markingLogs[student.id] || { status: 'Present', remarks: '' };
                      return (
                        <div 
                          key={student.id} 
                          className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:border-slate-700/80"
                        >
                          {/* Student identity */}
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-slate-950 text-slate-400 rounded-xl border border-slate-850 shrink-0">
                              <User className="w-5 h-5 text-slate-400" />
                            </div>
                            <div>
                              <p className="text-sm font-sans font-bold text-white leading-tight">{student.name}</p>
                              <p className="text-[10px] font-mono text-slate-400 mt-0.5">{student.admissionNo}</p>
                            </div>
                          </div>

                          {/* Action panel (Touch optimized buttons) */}
                          <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 flex-1 justify-end">
                            {/* Remarks comments input field */}
                            <div className="w-full sm:max-w-xs">
                              <input
                                type="text"
                                value={currentMark.remarks}
                                onChange={(e) => handleRemarkChange(student.id, e.target.value)}
                                placeholder="Add remarks (e.g. sick leave, late)..."
                                className="w-full bg-slate-950 border border-slate-850 text-slate-200 rounded-xl py-1.5 px-3 text-[11px] placeholder-slate-600 focus:outline-none"
                              />
                            </div>

                            {/* Status touch toggles (Fabulous fat button controls) */}
                            <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-850 shrink-0">
                              {(['Present', 'Absent', 'Late', 'Excused'] as Attendance['status'][]).map((st) => {
                                const isSelected = currentMark.status === st;
                                let colorClass = '';
                                if (isSelected) {
                                  if (st === 'Present') colorClass = 'bg-emerald-600 text-white font-bold';
                                  if (st === 'Absent') colorClass = 'bg-rose-600 text-white font-bold';
                                  if (st === 'Late') colorClass = 'bg-amber-500 text-slate-950 font-bold';
                                  if (st === 'Excused') colorClass = 'bg-sky-500 text-slate-950 font-bold';
                                } else {
                                  colorClass = 'text-slate-500 hover:text-slate-300';
                                }

                                return (
                                  <button
                                    key={st}
                                    type="button"
                                    onClick={() => handleMarkStatus(student.id, st)}
                                    className={`px-3 py-1 text-[10px] uppercase font-mono tracking-wider rounded-lg transition-all ${colorClass}`}
                                  >
                                    {st.substring(0, 3)}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </form>
        </div>
      )}

      {/* TAB CONTENT: HISTORY LOOKUP */}
      {(activeTab === 'history' || !canMark) && (
        <div className="space-y-4">
          {/* Lookup filters panel */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-900 p-4 rounded-xl border border-slate-800 items-end">
            <div>
              <label className="block text-[11px] font-mono uppercase text-slate-400 font-bold mb-1.5">Class Selection</label>
              <select
                value={historyClassId}
                onChange={(e) => setHistoryClassId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 text-white rounded-xl py-2 px-3 text-xs"
              >
                <option value="all">All Classes</option>
                {classes.map(cls => (
                  <option key={cls.id} value={cls.id}>{cls.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-slate-400 font-bold mb-1.5">Target Date</label>
              <input
                type="date"
                value={historyDate}
                onChange={(e) => setHistoryDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 text-white rounded-xl py-2 px-3 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-slate-400 font-bold mb-1.5">Search Name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 text-slate-500">
                  <Search className="w-3.5 h-3.5" />
                </span>
                <input
                  type="text"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  placeholder="Student or ADM-No..."
                  className="w-full bg-slate-950 border border-slate-850 text-white rounded-xl py-2 pl-8 pr-3 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Quick metrics calculations */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl text-center">
              <span className="text-xs font-mono text-slate-500 uppercase block">Total Checked-In</span>
              <strong className="text-xl font-bold text-slate-100 block mt-1">{filteredHistoryLogs.length} Students</strong>
            </div>
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl text-center">
              <span className="text-xs font-mono text-slate-500 uppercase block">Present Count</span>
              <strong className="text-xl font-bold text-emerald-400 block mt-1">
                {filteredHistoryLogs.filter(l => l.status === 'Present').length}
              </strong>
            </div>
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl text-center">
              <span className="text-xs font-mono text-slate-500 uppercase block">Lates / Excused</span>
              <strong className="text-xl font-bold text-amber-400 block mt-1">
                {filteredHistoryLogs.filter(l => l.status === 'Late' || l.status === 'Excused').length}
              </strong>
            </div>
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl text-center">
              <span className="text-xs font-mono text-slate-500 uppercase block">Absences Registered</span>
              <strong className="text-xl font-bold text-rose-400 block mt-1">
                {filteredHistoryLogs.filter(l => l.status === 'Absent').length}
              </strong>
            </div>
          </div>

          {/* Archive records list */}
          <div className="space-y-3">
            {filteredHistoryLogs.length === 0 ? (
              <div className="text-center py-12 bg-slate-900 border border-slate-800 rounded-2xl">
                <Calendar className="w-12 h-12 text-slate-600 mx-auto mb-2" />
                <p className="text-sm text-slate-400 font-semibold">No attendance check-ins found for the selected date/filters.</p>
                <p className="text-xs text-slate-600 mt-0.5">Please check your date selector or mark attendance for this date.</p>
              </div>
            ) : (
              <>
                {/* Desktop view table */}
                <div className="hidden md:block overflow-x-auto bg-slate-900 border border-slate-800 rounded-2xl">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-mono tracking-wider text-[10px] uppercase font-bold">
                        <th className="p-4">Student Name</th>
                        <th className="p-4">Admission No</th>
                        <th className="p-4">Class Room</th>
                        <th className="p-4">Status Check-In</th>
                        <th className="p-4">Instructor Remarks</th>
                        <th className="p-4 text-right">Logger Auditor</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      {filteredHistoryLogs.map((log) => {
                        const matchedStudent = students.find(s => s.id === log.studentId);
                        const matchedClass = classes.find(c => c.id === log.classId);
                        return (
                          <tr key={log.id} className="hover:bg-slate-850/50 transition-colors">
                            <td className="p-4 font-sans font-semibold text-white">{matchedStudent?.name || 'Unknown'}</td>
                            <td className="p-4 font-mono text-slate-400">{matchedStudent?.admissionNo || ''}</td>
                            <td className="p-4 font-bold text-slate-300">{matchedClass?.name || 'Unassigned'}</td>
                            <td className="p-4">
                              <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] uppercase font-mono font-bold ${getStatusBadgeStyles(log.status)}`}>
                                {log.status}
                              </span>
                            </td>
                            <td className="p-4 text-slate-400 italic max-w-xs truncate" title={log.remarks}>
                              {log.remarks || '—'}
                            </td>
                            <td className="p-4 text-right text-slate-500 font-mono text-[10px]">{log.markedBy}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile list cards */}
                <div className="grid grid-cols-1 gap-3 md:hidden">
                  {filteredHistoryLogs.map((log) => {
                    const matchedStudent = students.find(s => s.id === log.studentId);
                    const matchedClass = classes.find(c => c.id === log.classId);
                    return (
                      <div key={log.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="text-sm font-sans font-bold text-white">{matchedStudent?.name || 'Unknown'}</h4>
                            <p className="text-xs text-slate-400 font-semibold">{matchedClass?.name || 'Unassigned'}</p>
                          </div>
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] uppercase font-mono font-bold ${getStatusBadgeStyles(log.status)}`}>
                            {log.status}
                          </span>
                        </div>

                        {log.remarks && (
                          <p className="text-xs italic bg-slate-950 p-2 rounded-xl border border-slate-850 text-slate-400">
                            Remarks: {log.remarks}
                          </p>
                        )}

                        <div className="pt-2.5 border-t border-slate-850/60 flex justify-between text-[10px] text-slate-500 font-mono">
                          <span>ADM: {matchedStudent?.admissionNo}</span>
                          <span>Marked by: {log.markedBy.split(' ')[0]}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
