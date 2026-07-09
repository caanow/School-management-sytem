/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Users, 
  KeyRound, 
  Activity as ActivityIcon, 
  Plus, 
  Edit2, 
  Trash2, 
  ShieldAlert, 
  CheckCircle2, 
  Search, 
  UserPlus, 
  ShieldCheck,
  Eye,
  EyeOff
} from 'lucide-react';
import { User, UserRole, Activity } from '../types';

interface UserManagementProps {
  users: User[];
  currentUser: User;
  activities: Activity[];
  onUpdateUser: (updatedUser: User) => void;
  onAddUser: (newUser: User) => void;
  onDeleteUser: (userId: string) => void;
  onLogActivity: (action: string, details: string) => void;
}

export default function UserManagement({ 
  users, 
  currentUser, 
  activities,
  onUpdateUser, 
  onAddUser, 
  onDeleteUser,
  onLogActivity 
}: UserManagementProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'users' | 'audit'>(
    currentUser.role === 'School Admin' ? 'users' : 'profile'
  );

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  // Manage Users State
  const [searchTerm, setSearchTerm] = useState('');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isAddMode, setIsAddMode] = useState(false);

  // New/Edit User Form State
  const [formUsername, setFormUsername] = useState('');
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formRole, setFormRole] = useState<UserRole>('Student');
  const [formStatus, setFormStatus] = useState<'Active' | 'Inactive'>('Active');
  const [formPassword, setFormPassword] = useState('password123');
  const [formError, setFormError] = useState('');

  // Password Visibility
  const [showPassword, setShowPassword] = useState(false);

  // Password Change Handler
  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('All password fields are required.');
      return;
    }

    if (currentPassword !== currentUser.passwordHash) {
      setPasswordError('Your current password does not match.');
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('Confirm password does not match the new password.');
      return;
    }

    // Success - update the user object
    const updated = { ...currentUser, passwordHash: newPassword };
    onUpdateUser(updated);
    onLogActivity('Changed Password', 'Updated security credentials for their account.');
    
    setPasswordSuccess('Password successfully updated!');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  // User CRUD handlers
  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formUsername.trim() || !formName.trim() || !formEmail.trim() || !formPassword.trim()) {
      setFormError('All fields must be filled out.');
      return;
    }

    // Check duplicate username if adding
    if (isAddMode && users.some(u => u.username.toLowerCase() === formUsername.trim().toLowerCase())) {
      setFormError('Username already taken. Please pick another.');
      return;
    }

    if (editingUser) {
      // Edit mode
      const updated: User = {
        ...editingUser,
        username: formUsername.trim(),
        name: formName.trim(),
        email: formEmail.trim(),
        role: formRole,
        status: formStatus,
        passwordHash: formPassword
      };
      onUpdateUser(updated);
      onLogActivity('Updated User', `Modified account for ${updated.name} (@${updated.username}).`);
      setEditingUser(null);
    } else {
      // Add mode
      const newUser: User = {
        id: `U${Math.floor(1000 + Math.random() * 9000)}`,
        username: formUsername.trim(),
        name: formName.trim(),
        email: formEmail.trim(),
        role: formRole,
        status: formStatus,
        passwordHash: formPassword
      };
      onAddUser(newUser);
      onLogActivity('Created User', `Created new account for ${newUser.name} (@${newUser.username}) with role ${newUser.role}.`);
      setIsAddMode(false);
    }

    // Reset Form
    resetUserForm();
  };

  const resetUserForm = () => {
    setFormUsername('');
    setFormName('');
    setFormEmail('');
    setFormRole('Student');
    setFormStatus('Active');
    setFormPassword('password123');
    setFormError('');
  };

  const startEditUser = (user: User) => {
    setEditingUser(user);
    setIsAddMode(false);
    setFormUsername(user.username);
    setFormName(user.name);
    setFormEmail(user.email);
    setFormRole(user.role);
    setFormStatus(user.status);
    setFormPassword(user.passwordHash);
  };

  const handleDeleteUserClick = (user: User) => {
    if (user.id === currentUser.id) {
      alert("You cannot delete your own active session account!");
      return;
    }
    if (confirm(`Are you sure you want to delete the user account for ${user.name}?`)) {
      onDeleteUser(user.id);
      onLogActivity('Deleted User', `Removed account of ${user.name} (@${user.username}).`);
    }
  };

  // Filter users based on search
  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl lg:text-2xl font-sans font-bold text-white tracking-tight">User Management</h2>
          <p className="text-slate-400 text-xs lg:text-sm mt-0.5">Manage credentials, passwords, and track portal usage auditing logs.</p>
        </div>

        {/* Tab Selector */}
        <div className="bg-slate-900 p-1 rounded-xl border border-slate-800 flex gap-1 self-start md:self-auto">
          {(currentUser.role === 'School Admin') && (
            <button
              onClick={() => setActiveTab('users')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'users' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Users Directory
            </button>
          )}
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'profile' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            My Profile & Password
          </button>
          {currentUser.role === 'School Admin' && (
            <button
              onClick={() => setActiveTab('audit')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'audit' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Audit Log
            </button>
          )}
        </div>
      </div>

      {/* Tab Content: Users Directory */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          {/* Controls bar */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-slate-900 p-4 rounded-xl border border-slate-800">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search users by name, username, or role..."
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
            {!isAddMode && !editingUser && (
              <button
                id="btn-add-user-trigger"
                onClick={() => { setIsAddMode(true); resetUserForm(); }}
                className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shrink-0"
              >
                <UserPlus className="w-4 h-4" />
                <span>Add New User</span>
              </button>
            )}
          </div>

          {/* User Create / Edit Forms */}
          {(isAddMode || editingUser) && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-slate-800/60">
                <h3 className="font-sans font-bold text-slate-100 text-sm lg:text-base">
                  {editingUser ? `Edit Account Details: @${editingUser.username}` : 'Create Portal Access Account'}
                </h3>
                <button 
                  onClick={() => { setIsAddMode(false); setEditingUser(null); }} 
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

              <form onSubmit={handleSaveUser} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 font-bold mb-1">Username (Primary Login ID)</label>
                  <input
                    type="text"
                    disabled={!!editingUser}
                    value={formUsername}
                    onChange={(e) => setFormUsername(e.target.value)}
                    placeholder="e.g. teacher_samir"
                    className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3 text-xs disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-400 font-bold mb-1">Full Human Name</label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Samir Abdi"
                    className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-400 font-bold mb-1">E-mail Address</label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="samir@dugsiplus.com"
                    className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-400 font-bold mb-1">Secure Password</label>
                  <input
                    type="text"
                    value={formPassword}
                    onChange={(e) => setFormPassword(e.target.value)}
                    placeholder="Set temporary password"
                    className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-400 font-bold mb-1">Portal Access Role</label>
                  <select
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value as UserRole)}
                    className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3 text-xs focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="School Admin">School Admin</option>
                    <option value="Teacher">Teacher</option>
                    <option value="Student">Student</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 font-bold mb-1">Account State Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as 'Active' | 'Inactive')}
                    className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3 text-xs focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                <div className="md:col-span-2 pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => { setIsAddMode(false); setEditingUser(null); }}
                    className="bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-bold px-4 py-2 rounded-xl transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    id="btn-save-user"
                    className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-5 py-2 rounded-xl transition-colors"
                  >
                    Save Portal User
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Users Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredUsers.map((user) => (
              <div 
                key={user.id} 
                className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between transition-all hover:border-slate-700"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img 
                      src={user.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150"} 
                      alt={user.name} 
                      className="w-12 h-12 rounded-xl object-cover shrink-0 ring-2 ring-emerald-500/10"
                      referrerPolicy="no-referrer"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-sans font-bold text-slate-100 truncate">{user.name}</p>
                      <p className="text-xs text-slate-400 font-mono">@{user.username}</p>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">{user.email}</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono tracking-wider font-bold shrink-0 uppercase ${
                    user.role === 'School Admin'
                      ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                      : user.role === 'Teacher'
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                  }`}>
                    {user.role}
                  </span>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 font-mono text-[10px]">
                    <span className={`w-2 h-2 rounded-full ${user.status === 'Active' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                    <span className="text-slate-400">{user.status}</span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => startEditUser(user)}
                      className="p-1.5 bg-slate-950 text-slate-400 hover:text-white rounded-lg border border-slate-850 hover:border-slate-700 transition-colors"
                      title="Edit Account"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteUserClick(user)}
                      disabled={user.id === currentUser.id}
                      className="p-1.5 bg-slate-950 text-rose-500 hover:text-rose-400 disabled:opacity-40 rounded-lg border border-slate-850 hover:border-rose-950/40 transition-colors"
                      title="Delete User"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab Content: My Profile & Password */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Profile Cards info */}
          <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col items-center text-center space-y-4">
            <img 
              src={currentUser.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150"} 
              alt={currentUser.name} 
              className="w-24 h-24 rounded-2xl object-cover ring-4 ring-emerald-500/20 shadow-xl"
              referrerPolicy="no-referrer"
            />
            <div>
              <h3 className="text-lg font-sans font-bold text-white leading-tight">{currentUser.name}</h3>
              <p className="text-slate-400 font-mono text-xs mt-0.5">@{currentUser.username}</p>
            </div>

            <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3.5 py-1 rounded-full text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span className="text-xs font-bold font-mono tracking-wider uppercase">{currentUser.role}</span>
            </div>

            <div className="w-full text-left pt-4 space-y-3.5 border-t border-slate-800/80 text-xs">
              <div>
                <p className="text-slate-500 font-mono uppercase tracking-wider text-[10px] font-bold">Email</p>
                <p className="text-slate-200 font-medium mt-0.5">{currentUser.email}</p>
              </div>
              <div>
                <p className="text-slate-500 font-mono uppercase tracking-wider text-[10px] font-bold">Status</p>
                <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium mt-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Active System Portal Access
                </span>
              </div>
            </div>
          </div>

          {/* Right: Password Changer Form */}
          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 lg:p-6 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-800/60">
              <KeyRound className="w-5 h-5 text-emerald-400" />
              <h3 className="font-sans font-bold text-slate-100 text-sm lg:text-base">Change Account Password</h3>
            </div>

            {passwordError && (
              <div id="password-error-banner" className="flex items-start gap-2.5 p-3 bg-rose-950/40 border border-rose-900/30 rounded-xl text-rose-400 text-xs font-medium">
                <ShieldAlert className="w-4.5 h-4.5 shrink-0 text-rose-400" />
                <span>{passwordError}</span>
              </div>
            )}

            {passwordSuccess && (
              <div id="password-success-banner" className="flex items-start gap-2.5 p-3 bg-emerald-950/40 border border-emerald-900/30 rounded-xl text-emerald-400 text-xs font-medium">
                <CheckCircle2 className="w-4.5 h-4.5 shrink-0 text-emerald-400" />
                <span>{passwordSuccess}</span>
              </div>
            )}

            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <label className="block text-xs text-slate-400 font-bold mb-1">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3.5 text-xs focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 font-bold mb-1">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 6 characters long"
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3.5 text-xs focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 font-bold mb-1">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl py-2 px-3.5 text-xs focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  id="btn-update-password"
                  className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2.5 px-5 rounded-xl transition-all shadow-md active:translate-y-px"
                >
                  Save New Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tab Content: System Audit Logs (School Admin ONLY) */}
      {activeTab === 'audit' && currentUser.role === 'School Admin' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 lg:p-6 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-800/60">
            <ActivityIcon className="w-5 h-5 text-indigo-400" />
            <h3 className="font-sans font-bold text-slate-100 text-sm lg:text-base">System Audit Timeline</h3>
          </div>

          <div className="divide-y divide-slate-800 max-h-[400px] overflow-y-auto custom-scrollbar">
            {activities.length === 0 ? (
              <p className="text-xs text-slate-500 italic text-center py-6">No auditable activities recorded.</p>
            ) : (
              activities.slice().reverse().map((act) => (
                <div key={act.id} className="py-3.5 flex flex-col sm:flex-row justify-between sm:items-start gap-2.5 text-xs">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-200">{act.action}</span>
                      <span className="px-2 py-0.5 bg-slate-950 text-emerald-400 rounded-md font-mono text-[10px] uppercase font-bold border border-slate-850">
                        {act.userRole}
                      </span>
                    </div>
                    <p className="text-slate-400 mt-1 leading-relaxed">{act.details}</p>
                    <p className="text-slate-500 text-[10px] mt-1 font-mono">Operator ID: {act.userId} ({act.userName})</p>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono shrink-0 whitespace-nowrap self-start sm:self-auto bg-slate-950 border border-slate-850/60 px-2.5 py-1 rounded-lg">
                    {new Date(act.timestamp).toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
