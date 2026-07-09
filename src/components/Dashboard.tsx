/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Users, 
  GraduationCap, 
  Briefcase, 
  BookOpen, 
  Calendar, 
  TrendingUp, 
  Activity as ActivityIcon, 
  Clock, 
  User, 
  School,
  FileBarChart
} from 'lucide-react';
import { SystemDatabase, User as UserType } from '../types';

interface DashboardProps {
  db: SystemDatabase;
  currentUser: UserType;
  setActiveTab: (tab: string) => void;
}

export default function Dashboard({ db, currentUser, setActiveTab }: DashboardProps) {
  // Calculations
  const totalStudents = db.students.length;
  const totalTeachers = db.teachers.length;
  const totalClasses = db.classes.length;

  // Calculate Overall Attendance Rate
  const totalLogs = db.attendance.length;
  const presentLogs = db.attendance.filter(a => a.status === 'Present' || a.status === 'Late' || a.status === 'Excused').length;
  const attendanceRate = totalLogs > 0 ? Math.round((presentLogs / totalLogs) * 100) : 100;

  // Personal context for Teacher / Student
  let teacherProfile = null;
  let studentProfile = null;
  let studentClass = null;
  let personalAttendanceRate = 100;

  if (currentUser.role === 'Teacher' && currentUser.targetId) {
    teacherProfile = db.teachers.find(t => t.id === currentUser.targetId);
  } else if (currentUser.role === 'Student' && currentUser.targetId) {
    studentProfile = db.students.find(s => s.id === currentUser.targetId);
    if (studentProfile) {
      studentClass = db.classes.find(c => c.id === studentProfile?.classId);
      // Student attendance
      const studentLogs = db.attendance.filter(a => a.studentId === currentUser.targetId);
      const studentPresent = studentLogs.filter(a => a.status === 'Present' || a.status === 'Late' || a.status === 'Excused').length;
      personalAttendanceRate = studentLogs.length > 0 ? Math.round((studentPresent / studentLogs.length) * 100) : 100;
    }
  }

  // Attendance rate by class for a nice visual chart
  const classStats = db.classes.map(cls => {
    const classStudents = db.students.filter(s => s.classId === cls.id).map(s => s.id);
    const logs = db.attendance.filter(a => classStudents.includes(a.studentId));
    const present = logs.filter(a => a.status === 'Present' || a.status === 'Late' || a.status === 'Excused').length;
    const rate = logs.length > 0 ? Math.round((present / logs.length) * 100) : 100;
    return {
      name: cls.name,
      rate: rate,
      totalStudents: classStudents.length,
      capacity: cls.capacity
    };
  });

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl lg:text-2xl font-sans font-bold text-white tracking-tight">
              Marhaban, {currentUser.name}!
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              {currentUser.role === 'School Admin'
                ? 'Welcome to the central administrative dashboard of DugsiPlus Academy.'
                : currentUser.role === 'Teacher'
                ? `Welcome back, Prof. View and log daily student attendance and class materials.`
                : `Student Portal Access. View your profile, academic records, and track your attendance.`}
            </p>
          </div>
          <div className="text-slate-400 text-xs font-mono bg-slate-950/60 border border-slate-800 px-3.5 py-1.5 rounded-xl shrink-0 flex items-center gap-1.5 self-start md:self-auto">
            <Clock className="w-3.5 h-3.5 text-emerald-500" />
            <span>Academic Year: 2026/2027</span>
          </div>
        </div>
      </div>

      {/* Role-Specific Shortcuts (For Teacher/Student) */}
      {currentUser.role === 'Teacher' && teacherProfile && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 bg-emerald-950/20 border border-emerald-900/30 rounded-2xl">
            <h3 className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-bold mb-2">Teacher Assignment Profile</h3>
            <p className="text-lg font-bold text-slate-100">{teacherProfile.name}</p>
            <p className="text-sm text-slate-400 mt-1">Qualification: {teacherProfile.qualification}</p>
            <div className="mt-3 flex gap-2">
              <span className="text-xs bg-slate-800 text-slate-300 px-2.5 py-1 rounded-lg border border-slate-700/50">
                Staff No: {teacherProfile.employeeNo}
              </span>
              <span className="text-xs bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                Status: {teacherProfile.status}
              </span>
            </div>
          </div>
          <div className="p-5 bg-indigo-950/20 border border-indigo-900/30 rounded-2xl flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-mono uppercase tracking-wider text-indigo-400 font-bold mb-1">Quick Action</h3>
              <p className="text-slate-200 text-sm">Review student logs or take attendance for assigned courses.</p>
            </div>
            <button
              onClick={() => setActiveTab('attendance')}
              className="mt-3 inline-flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors self-start shadow-md"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Mark Attendance Now</span>
            </button>
          </div>
        </div>
      )}

      {currentUser.role === 'Student' && studentProfile && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl">
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold mb-1.5">Class Enrollment</h3>
            <p className="text-2xl font-bold text-white">{studentClass?.name || 'Unassigned'}</p>
            <p className="text-xs text-slate-500 mt-1 font-mono">{studentClass?.room || 'No Room Assigned'}</p>
          </div>
          <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl">
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold mb-1.5">Personal Attendance Rate</h3>
            <p className="text-2xl font-bold text-emerald-400">{personalAttendanceRate}%</p>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
              <div className="bg-emerald-500 h-full rounded-full transition-all" style={{ width: `${personalAttendanceRate}%` }} />
            </div>
          </div>
          <div className="p-5 bg-indigo-950/20 border border-indigo-900/30 rounded-2xl flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-mono uppercase tracking-wider text-indigo-400 font-bold mb-1">My Reports</h3>
              <p className="text-slate-200 text-xs">Download your full printable academic report.</p>
            </div>
            <button
              onClick={() => setActiveTab('reports')}
              className="mt-3 inline-flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors self-start shadow-md"
            >
              <FileBarChart className="w-3.5 h-3.5" />
              <span>View My Reports</span>
            </button>
          </div>
        </div>
      )}

      {/* Bento Grid Stats Widgets */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Students */}
        <button
          onClick={() => setActiveTab('students')}
          className="p-4 lg:p-5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-2xl flex items-center gap-4 transition-all hover:-translate-y-0.5 text-left group"
        >
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl group-hover:bg-emerald-500/20 transition-all">
            <GraduationCap className="w-6 h-6 lg:w-7 lg:h-7" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-mono uppercase font-semibold">Students</p>
            <p className="text-2xl lg:text-3xl font-sans font-bold text-white mt-0.5">{totalStudents}</p>
          </div>
        </button>

        {/* Total Teachers */}
        <button
          onClick={() => setActiveTab('teachers')}
          className="p-4 lg:p-5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-2xl flex items-center gap-4 transition-all hover:-translate-y-0.5 text-left group"
        >
          <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl group-hover:bg-indigo-500/20 transition-all">
            <Briefcase className="w-6 h-6 lg:w-7 lg:h-7" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-mono uppercase font-semibold">Teachers</p>
            <p className="text-2xl lg:text-3xl font-sans font-bold text-white mt-0.5">{totalTeachers}</p>
          </div>
        </button>

        {/* Total Classes */}
        <button
          onClick={() => setActiveTab('classes')}
          className="p-4 lg:p-5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-2xl flex items-center gap-4 transition-all hover:-translate-y-0.5 text-left group"
        >
          <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl group-hover:bg-amber-500/20 transition-all">
            <BookOpen className="w-6 h-6 lg:w-7 lg:h-7" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-mono uppercase font-semibold">Classes</p>
            <p className="text-2xl lg:text-3xl font-sans font-bold text-white mt-0.5">{totalClasses}</p>
          </div>
        </button>

        {/* Average Attendance */}
        <button
          onClick={() => setActiveTab('attendance')}
          className="p-4 lg:p-5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-2xl flex items-center gap-4 transition-all hover:-translate-y-0.5 text-left group"
        >
          <div className="p-3 bg-sky-500/10 text-sky-400 rounded-xl group-hover:bg-sky-500/20 transition-all">
            <TrendingUp className="w-6 h-6 lg:w-7 lg:h-7" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-mono uppercase font-semibold">Attendance</p>
            <p className="text-2xl lg:text-3xl font-sans font-bold text-white mt-0.5">{attendanceRate}%</p>
          </div>
        </button>
      </div>

      {/* Main Grid: Visuals and History split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Attendance Trends (Pure Tailwind / Custom SVG for maximum responsiveness & zero React 19 dependencies) */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 lg:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
              <h3 className="font-sans font-bold text-slate-100 text-sm lg:text-base">Class Performance & Capacity Overview</h3>
            </div>
            <span className="text-[10px] font-mono text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-md font-bold uppercase">Live Rates</span>
          </div>

          <div className="space-y-4 pt-2">
            {classStats.map((item, index) => (
              <div key={index} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <span className="text-slate-200 font-bold">{item.name}</span>
                  <div className="flex items-center gap-2">
                    <span>Attendance: <strong className="text-emerald-400 font-bold">{item.rate}%</strong></span>
                    <span className="text-slate-600">|</span>
                    <span>Students: <strong className="text-slate-300 font-bold">{item.totalStudents}/{item.capacity}</strong></span>
                  </div>
                </div>
                {/* Visual Progress Bar Stack (Attendance in Emerald, Rest in Slate) */}
                <div className="relative w-full h-3.5 bg-slate-950 rounded-lg overflow-hidden border border-slate-850">
                  <div 
                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-emerald-600 to-emerald-500 rounded-lg transition-all duration-1000" 
                    style={{ width: `${item.rate}%` }}
                  />
                  <span className="absolute right-2.5 top-0.5 text-[9px] font-mono font-bold text-slate-500">
                    Cap: {Math.round((item.totalStudents / item.capacity) * 100)}%
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Helper visual legend */}
          <div className="flex items-center gap-4 text-[11px] font-mono text-slate-500 border-t border-slate-800/60 pt-4">
            <div className="flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 bg-emerald-500 rounded-sm" />
              <span>Attendance Rate</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 bg-slate-950 border border-slate-800 rounded-sm" />
              <span>Seat Occupancy Level</span>
            </div>
          </div>
        </div>

        {/* Recent System Activities (School Admin view audit, others see school updates) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 lg:p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800/60">
              <div className="flex items-center gap-2">
                <ActivityIcon className="w-5 h-5 text-indigo-400" />
                <h3 className="font-sans font-bold text-slate-100 text-sm lg:text-base">Recent Activities</h3>
              </div>
              <button 
                onClick={() => setActiveTab('users')} 
                className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
              >
                Audits
              </button>
            </div>

            <div className="space-y-3.5 max-h-[220px] overflow-y-auto custom-scrollbar">
              {db.activities.length === 0 ? (
                <p className="text-xs text-slate-500 italic text-center py-4">No recent system activities logged.</p>
              ) : (
                db.activities.slice().reverse().map((act) => (
                  <div key={act.id} className="flex gap-3 text-xs items-start">
                    <div className="p-1.5 bg-slate-950 rounded-lg text-slate-400 mt-0.5 border border-slate-850 shrink-0">
                      <User className="w-3.5 h-3.5 text-emerald-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-slate-200 font-semibold truncate leading-normal">
                        {act.action}
                      </p>
                      <p className="text-slate-400 text-[11px] mt-0.5 leading-relaxed">
                        {act.details}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-500 font-mono">
                        <span className="text-emerald-500 font-bold font-mono">@{act.userName.split(' ')[0]}</span>
                        <span>&bull;</span>
                        <span>{new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 pt-3.5 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-500 font-mono">
            <span>Core Version: 1.0.4</span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Database Loaded
            </span>
          </div>
        </div>
      </div>

      {/* Classroom Quick Stats / Bento Grid Part 2 */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 lg:p-6">
        <h3 className="font-sans font-bold text-slate-100 text-sm lg:text-base mb-4 flex items-center gap-2">
          <School className="w-5 h-5 text-emerald-400" />
          <span>Active Academics Overview</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-slate-950/60 border border-slate-850 rounded-xl space-y-1">
            <p className="text-xs font-mono text-slate-500 uppercase">Registered Course Subjects</p>
            <p className="text-xl font-bold text-white">{db.subjects.length} Subjects</p>
            <p className="text-xs text-slate-400">MATH, CHEM, PHYS, BIO, HIST, ENG</p>
          </div>
          <div className="p-4 bg-slate-950/60 border border-slate-850 rounded-xl space-y-1">
            <p className="text-xs font-mono text-slate-500 uppercase">Active Class Roles</p>
            <p className="text-xl font-bold text-white">{db.assignments.length} Course Maps</p>
            <p className="text-xs text-slate-400">Assigned classes to course teachers</p>
          </div>
          <div className="p-4 bg-slate-950/60 border border-slate-850 rounded-xl space-y-1">
            <p className="text-xs font-mono text-slate-500 uppercase">System Status</p>
            <p className="text-xl font-bold text-emerald-400 flex items-center gap-1.5">
              Fully Operational
            </p>
            <p className="text-xs text-slate-400">Mobile Adaptivity Active</p>
          </div>
        </div>
      </div>
    </div>
  );
}
