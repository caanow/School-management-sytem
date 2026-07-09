/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { initialDatabase } from './mockData';
import { SystemDatabase, User, Student, Teacher, Class, Subject, ClassAssignment, Attendance, Activity } from './types';
import Sidebar from './components/Sidebar';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import UserManagement from './components/UserManagement';
import StudentManagement from './components/StudentManagement';
import TeacherManagement from './components/TeacherManagement';
import ClassSubjectManagement from './components/ClassSubjectManagement';
import AttendanceManagement from './components/AttendanceManagement';
import Reports from './components/Reports';
import { School } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'dugsiplus_db';

export default function App() {
  const [db, setDb] = useState<SystemDatabase>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error("Failed to parse localStorage database", e);
    }
    return initialDatabase;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const storedUser = localStorage.getItem('dugsiplus_session');
      if (storedUser) {
        return JSON.parse(storedUser);
      }
    } catch (e) {
      console.error("Failed to parse session", e);
    }
    return null;
  });

  const [activeTab, setActiveTab] = useState<string>('dashboard');

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem('dugsiplus_theme');
      return stored === 'light' ? false : true;
    } catch (e) {
      return true;
    }
  });

  // Apply dark/light theme class to document
  useEffect(() => {
    try {
      if (isDarkMode) {
        document.documentElement.classList.add('dark');
        document.documentElement.classList.remove('light');
      } else {
        document.documentElement.classList.add('light');
        document.documentElement.classList.remove('dark');
      }
      localStorage.setItem('dugsiplus_theme', isDarkMode ? 'dark' : 'light');
    } catch (e) {
      console.error("Failed to persist theme state", e);
    }
  }, [isDarkMode]);

  const handleToggleTheme = () => {
    setIsDarkMode(prev => !prev);
  };

  // Persist DB state to localStorage on modification
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(db));
    } catch (e) {
      console.error("Failed to persist database state", e);
    }
  }, [db]);

  // Persist active session state
  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('dugsiplus_session', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('dugsiplus_session');
      }
    } catch (e) {
      console.error("Failed to persist session state", e);
    }
  }, [currentUser]);

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    setActiveTab('dashboard');
    logActivity('User Sign In', 'Authenticated successfully and entered school portal.', user);
  };

  const handleLogout = () => {
    if (currentUser) {
      logActivity('User Sign Out', 'Terminated active portal session.', currentUser);
    }
    setCurrentUser(null);
  };

  // Activity Logger Helper
  const logActivity = (action: string, details: string, userOverride?: User) => {
    const operator = userOverride || currentUser;
    if (!operator) return;

    const newActivity: Activity = {
      id: `ACT${Math.floor(10000 + Math.random() * 90000)}`,
      timestamp: new Date().toISOString(),
      userId: operator.id,
      userName: operator.name,
      userRole: operator.role,
      action,
      details
    };

    setDb(prev => ({
      ...prev,
      activities: [...prev.activities, newActivity]
    }));
  };

  // State Modifiers: USERS
  const handleAddUser = (newUser: User) => {
    setDb(prev => ({
      ...prev,
      users: [...prev.users, newUser]
    }));
  };

  const handleUpdateUser = (updatedUser: User) => {
    setDb(prev => ({
      ...prev,
      users: prev.users.map(u => u.id === updatedUser.id ? updatedUser : u)
    }));
    // If updating the active logged-in user, refresh their session
    if (currentUser && currentUser.id === updatedUser.id) {
      setCurrentUser(updatedUser);
    }
  };

  const handleDeleteUser = (userId: string) => {
    setDb(prev => ({
      ...prev,
      users: prev.users.filter(u => u.id !== userId)
    }));
  };

  // State Modifiers: STUDENTS
  const handleAddStudent = (student: Student) => {
    setDb(prev => ({
      ...prev,
      students: [...prev.students, student]
    }));
  };

  const handleUpdateStudent = (updatedStudent: Student) => {
    setDb(prev => ({
      ...prev,
      students: prev.students.map(s => s.id === updatedStudent.id ? updatedStudent : s)
    }));
  };

  const handleDeleteStudent = (studentId: string) => {
    setDb(prev => ({
      ...prev,
      students: prev.students.filter(s => s.id !== studentId),
      // Clean attendance history associated with deleted student
      attendance: prev.attendance.filter(a => a.studentId !== studentId)
    }));
  };

  // State Modifiers: TEACHERS
  const handleAddTeacher = (teacher: Teacher) => {
    setDb(prev => ({
      ...prev,
      teachers: [...prev.teachers, teacher]
    }));
  };

  const handleUpdateTeacher = (updatedTeacher: Teacher) => {
    setDb(prev => ({
      ...prev,
      teachers: prev.teachers.map(t => t.id === updatedTeacher.id ? updatedTeacher : t)
    }));
  };

  const handleDeleteTeacher = (teacherId: string) => {
    setDb(prev => ({
      ...prev,
      teachers: prev.teachers.filter(t => t.id !== teacherId),
      // Clean assignments associated with deleted teacher
      assignments: prev.assignments.filter(as => as.teacherId !== teacherId)
    }));
  };

  // State Modifiers: CLASSES
  const handleAddClass = (newClass: Class) => {
    setDb(prev => ({
      ...prev,
      classes: [...prev.classes, newClass]
    }));
  };

  const handleUpdateClass = (updatedClass: Class) => {
    setDb(prev => ({
      ...prev,
      classes: prev.classes.map(c => c.id === updatedClass.id ? updatedClass : c)
    }));
  };

  const handleDeleteClass = (classId: string) => {
    setDb(prev => ({
      ...prev,
      classes: prev.classes.filter(c => c.id !== classId),
      // Clean assignments and attendance associated with deleted class
      assignments: prev.assignments.filter(as => as.classId !== classId),
      attendance: prev.attendance.filter(a => a.classId !== classId)
    }));
  };

  // State Modifiers: SUBJECTS
  const handleAddSubject = (newSubject: Subject) => {
    setDb(prev => ({
      ...prev,
      subjects: [...prev.subjects, newSubject]
    }));
  };

  const handleUpdateSubject = (updatedSubject: Subject) => {
    setDb(prev => ({
      ...prev,
      subjects: prev.subjects.map(s => s.id === updatedSubject.id ? updatedSubject : s)
    }));
  };

  const handleDeleteSubject = (subjectId: string) => {
    setDb(prev => ({
      ...prev,
      subjects: prev.subjects.filter(s => s.id !== subjectId),
      // Clean assignments mapping to deleted subject
      assignments: prev.assignments.filter(as => as.subjectId !== subjectId)
    }));
  };

  // State Modifiers: CLASS COURSE LOAD ASSIGNMENTS
  const handleAddAssignment = (newAssignment: ClassAssignment) => {
    setDb(prev => ({
      ...prev,
      assignments: [...prev.assignments, newAssignment]
    }));
  };

  const handleDeleteAssignment = (assignmentId: string) => {
    setDb(prev => ({
      ...prev,
      assignments: prev.assignments.filter(as => as.id !== assignmentId)
    }));
  };

  // State Modifiers: ATTENDANCE
  const handleSaveAttendance = (newLogs: Attendance[]) => {
    setDb(prev => {
      // Overwrite previous logs for matching student + class + date
      const filterOutKeys = newLogs.map(l => `${l.studentId}-${l.classId}-${l.date}`);
      
      const filteredExisting = prev.attendance.filter(log => {
        const key = `${log.studentId}-${log.classId}-${log.date}`;
        return !filterOutKeys.includes(key);
      });

      return {
        ...prev,
        attendance: [...filteredExisting, ...newLogs]
      };
    });
  };

  // Render Portal Content depending on navigation active tab
  const renderTabContent = () => {
    if (!currentUser) return null;

    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            db={db} 
            currentUser={currentUser} 
            setActiveTab={setActiveTab} 
          />
        );
      case 'users':
        return (
          <UserManagement
            users={db.users}
            currentUser={currentUser}
            activities={db.activities}
            onUpdateUser={handleUpdateUser}
            onAddUser={handleAddUser}
            onDeleteUser={handleDeleteUser}
            onLogActivity={(action, details) => logActivity(action, details)}
          />
        );
      case 'students':
        return (
          <StudentManagement
            students={db.students}
            classes={db.classes}
            attendance={db.attendance}
            userRole={currentUser.role}
            onAddStudent={handleAddStudent}
            onUpdateStudent={handleUpdateStudent}
            onDeleteStudent={handleDeleteStudent}
            onLogActivity={(action, details) => logActivity(action, details)}
          />
        );
      case 'teachers':
        return (
          <TeacherManagement
            teachers={db.teachers}
            classes={db.classes}
            subjects={db.subjects}
            assignments={db.assignments}
            userRole={currentUser.role}
            onAddTeacher={handleAddTeacher}
            onUpdateTeacher={handleUpdateTeacher}
            onDeleteTeacher={handleDeleteTeacher}
            onAddAssignment={handleAddAssignment}
            onDeleteAssignment={handleDeleteAssignment}
            onLogActivity={(action, details) => logActivity(action, details)}
          />
        );
      case 'classes':
        return (
          <ClassSubjectManagement
            classes={db.classes}
            subjects={db.subjects}
            students={db.students}
            assignments={db.assignments}
            teachers={db.teachers}
            userRole={currentUser.role}
            onAddClass={handleAddClass}
            onUpdateClass={handleUpdateClass}
            onDeleteClass={handleDeleteClass}
            onAddSubject={handleAddSubject}
            onUpdateSubject={handleUpdateSubject}
            onDeleteSubject={handleDeleteSubject}
            onLogActivity={(action, details) => logActivity(action, details)}
          />
        );
      case 'attendance':
        return (
          <AttendanceManagement
            attendance={db.attendance}
            students={db.students}
            classes={db.classes}
            currentUser={currentUser}
            onSaveAttendance={handleSaveAttendance}
            onLogActivity={(action, details) => logActivity(action, details)}
          />
        );
      case 'reports':
        return (
          <Reports
            students={db.students}
            teachers={db.teachers}
            classes={db.classes}
            subjects={db.subjects}
            assignments={db.assignments}
            attendance={db.attendance}
          />
        );
      default:
        return (
          <div className="text-center py-12 text-slate-400">
            Feature module under active deployment.
          </div>
        );
    }
  };

  // Main view router (Logged In Portal vs. Sign In Splash page)
  if (!currentUser) {
    return (
      <Auth 
        users={db.users} 
        onLoginSuccess={handleLoginSuccess} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col lg:flex-row relative">
      {/* Sidebar navigation system */}
      <Sidebar 
        currentUser={currentUser} 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onLogout={handleLogout} 
        isDarkMode={isDarkMode}
        onToggleTheme={handleToggleTheme}
      />

      {/* Main portal viewport frame */}
      <main className="flex-1 overflow-y-auto px-4 py-6 md:px-6 lg:p-8 pt-20 lg:pt-8 w-full max-w-7xl mx-auto custom-scrollbar">
        {renderTabContent()}
      </main>
    </div>
  );
}
