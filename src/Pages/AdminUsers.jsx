import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Navbar from "../Components/Navbar.jsx";
import FooterSection from "../Components/FooterSection.jsx";
import {
  fetchUsers,
  createUserBySuperAdmin,
  updateUserBySuperAdmin,
  toggleSuspendUser,
  deleteUser,
  tokenStorage,
} from "../utils/api.js";
import {
  UserPlus,
  ShieldCheck,
  UserCheck,
  UserX,
  Trash2,
  Edit,
  Search,
  Loader2,
  CheckCircle,
  AlertCircle,
  Lock,
  Mail,
  User,
  Phone,
  ArrowLeft,
  Crown,
  Eye,
  EyeOff
} from "lucide-react";

const AdminUsers = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Form State
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: "admin",
  });
  const [formError, setFormError] = useState("");

  const getAuthToken = () => token || tokenStorage.get();

  const loadUsersData = async () => {
    setLoading(true);
    setError("");
    try {
      const authToken = getAuthToken();
      const data = await fetchUsers(authToken);
      setUsers(data.users || []);
    } catch (err) {
      setError(err.message || "Failed to load users list");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsersData();
  }, [token]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleOpenCreateModal = () => {
    setEditingUser(null);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setFormData({
      name: "",
      username: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      role: "admin",
    });
    setFormError("");
    setShowAddModal(true);
  };

  const handleOpenEditModal = (targetUser) => {
    setEditingUser(targetUser);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setFormData({
      name: targetUser.name || "",
      username: targetUser.username || "",
      email: targetUser.email || "",
      phone: targetUser.phone || "",
      password: "",
      confirmPassword: "",
      role: targetUser.role || "admin",
    });
    setFormError("");
    setShowAddModal(true);
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!formData.name.trim() || !formData.email.trim()) {
      setFormError("Full Name and Email Address are required.");
      return;
    }

    // Creating new user requires password
    if (!editingUser) {
      if (!formData.password || !formData.confirmPassword) {
        setFormError("Password and Confirm Password are required for new accounts.");
        return;
      }
    }

    // Check matching password if entered
    if (formData.password || formData.confirmPassword) {
      if (formData.password !== formData.confirmPassword) {
        setFormError("Password and Confirm Password do not match.");
        return;
      }
      if (formData.password.length < 6) {
        setFormError("Password must be at least 6 characters long.");
        return;
      }
    }

    setSubmitting(true);
    try {
      const authToken = getAuthToken();
      let res;
      if (editingUser) {
        res = await updateUserBySuperAdmin(editingUser.id || editingUser._id, formData, authToken);
        setSuccessMsg(res.message || "User updated successfully!");
      } else {
        res = await createUserBySuperAdmin(formData, authToken);
        setSuccessMsg(res.message || "User created successfully!");
      }

      setShowAddModal(false);
      setEditingUser(null);
      setFormData({
        name: "",
        username: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
        role: "admin",
      });
      loadUsersData();
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (err) {
      setFormError(err.message || "Failed to save user details");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleSuspend = async (targetUser) => {
    const isSuspending = !targetUser.isSuspended;
    const actionText = isSuspending ? "suspend" : "reactivate";
    
    if (!window.confirm(`Are you sure you want to ${actionText} ${targetUser.name}'s account?`)) {
      return;
    }

    try {
      const res = await toggleSuspendUser(targetUser.id || targetUser._id, getAuthToken());
      setSuccessMsg(res.message || `Account updated successfully`);
      loadUsersData();
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (err) {
      alert(err.message || `Failed to ${actionText} user`);
    }
  };

  const handleDeleteUser = async (targetUser) => {
    if (!window.confirm(`WARNING: Are you sure you want to permanently delete user "${targetUser.name}" (${targetUser.email})? This action cannot be undone.`)) {
      return;
    }

    try {
      const res = await deleteUser(targetUser.id || targetUser._id, getAuthToken());
      setSuccessMsg(res.message || "User deleted successfully");
      loadUsersData();
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (err) {
      alert(err.message || "Failed to delete user");
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase();
    return (
      (u.name && u.name.toLowerCase().includes(q)) ||
      (u.username && u.username.toLowerCase().includes(q)) ||
      (u.email && u.email.toLowerCase().includes(q)) ||
      (u.role && u.role.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 px-4 sm:px-8 lg:px-12 py-10 lg:py-14 max-w-7xl mx-auto w-full">
        {/* Navigation Top bar */}
        <div className="mb-6">
          <button
            onClick={() => navigate("/admin")}
            className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-purple-600 transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Control Center
          </button>
        </div>

        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-bold uppercase tracking-wider mb-2">
              <Crown className="h-3.5 w-3.5" /> SuperAdmin Control
            </div>
            <h1 className="text-3xl font-bold text-gray-900">User & Admin Management</h1>
            <p className="text-sm text-gray-600 mt-1">
              Add or edit admins & users, manage system roles, suspend access, or delete accounts.
            </p>
          </div>

          <button
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-2 px-5 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold text-sm rounded-2xl shadow-lg shadow-purple-200 transition cursor-pointer self-start sm:self-auto"
          >
            <UserPlus className="h-4 w-4" /> Add User / Admin
          </button>
        </header>

        {/* Notification Toast */}
        {successMsg && (
          <div className="mb-6 p-4 rounded-2xl border border-emerald-300 bg-emerald-50 text-emerald-800 text-sm font-medium flex items-center gap-3 shadow-sm">
            <CheckCircle className="h-5 w-5 text-emerald-600 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 rounded-2xl border border-red-300 bg-red-50 text-red-800 text-sm font-medium flex items-center gap-3 shadow-sm">
            <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Search & Filter Card */}
        <div className="bg-white p-4 rounded-3xl border border-gray-200 shadow-sm mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, username, or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-purple-500 focus:bg-white text-gray-900"
            />
          </div>

          <div className="text-xs font-semibold text-gray-500">
            Total Accounts: <span className="text-gray-900 font-bold">{users.length}</span>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-3xl border border-gray-200 shadow-lg shadow-gray-200/50 overflow-hidden">
          {loading ? (
            <div className="py-20 text-center flex flex-col items-center justify-center">
              <Loader2 className="h-8 w-8 text-purple-600 animate-spin mb-3" />
              <p className="text-sm font-medium text-gray-500">Loading user accounts...</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="py-16 text-center text-sm text-gray-500">
              No user accounts found matching your search.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-xs uppercase tracking-wider font-semibold text-gray-500">
                    <th className="px-6 py-4">User Details</th>
                    <th className="px-6 py-4">Contact & Username</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {filteredUsers.map((u) => {
                    const isSelf = user && (user.id === u.id || user._id === u.id || user.email === u.email);
                    
                    return (
                      <tr key={u.id || u._id} className="hover:bg-gray-50/80 transition">
                        {/* User Details */}
                        <td className="px-6 py-4">
                          <div className="font-semibold text-gray-900 flex items-center gap-2">
                            {u.name}
                            {isSelf && (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                                You
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-gray-500 font-mono mt-0.5">{u.email}</div>
                        </td>

                        {/* Username & Phone */}
                        <td className="px-6 py-4">
                          <div className="text-xs font-mono text-gray-700">
                            {u.username ? `@${u.username}` : <span className="text-gray-400 italic">No username</span>}
                          </div>
                          <div className="text-xs text-gray-500 mt-0.5">
                            {u.phone || <span className="text-gray-400 italic">No phone</span>}
                          </div>
                        </td>

                        {/* Role Badge */}
                        <td className="px-6 py-4">
                          {u.role === "superadmin" ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-bold border border-purple-200">
                              <Crown className="h-3 w-3" /> SuperAdmin
                            </span>
                          ) : u.role === "admin" ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200">
                              <ShieldCheck className="h-3 w-3" /> Admin
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-medium border border-blue-200">
                              <User className="h-3 w-3" /> User / Student
                            </span>
                          )}
                        </td>

                        {/* Status Badge */}
                        <td className="px-6 py-4">
                          {u.isSuspended ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-red-800 text-xs font-bold border border-red-200">
                              <UserX className="h-3 w-3 text-red-600" /> Suspended
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold border border-emerald-200">
                              <UserCheck className="h-3 w-3 text-emerald-600" /> Active
                            </span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {/* Edit Button */}
                            <button
                              onClick={() => handleOpenEditModal(u)}
                              className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 transition flex items-center gap-1 cursor-pointer"
                              title="Edit user details"
                            >
                              <Edit className="h-3.5 w-3.5" /> Edit
                            </button>

                            {/* Suspend / Reactivate Button */}
                            {!isSelf && (
                              <button
                                onClick={() => handleToggleSuspend(u)}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition flex items-center gap-1 cursor-pointer ${
                                  u.isSuspended
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100"
                                    : "bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100"
                                }`}
                              >
                                {u.isSuspended ? (
                                  <>
                                    <UserCheck className="h-3.5 w-3.5" /> Reactivate
                                  </>
                                ) : (
                                  <>
                                    <UserX className="h-3.5 w-3.5" /> Suspend
                                  </>
                                )}
                              </button>
                            )}

                            {/* Delete Button */}
                            {!isSelf && (
                              <button
                                onClick={() => handleDeleteUser(u)}
                                className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition flex items-center gap-1 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" /> Delete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Add / Edit User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-gray-100 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between mb-6 border-b border-gray-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 bg-purple-100 text-purple-700 rounded-2xl">
                  {editingUser ? <Edit className="h-5 w-5" /> : <UserPlus className="h-5 w-5" />}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    {editingUser ? `Edit Account: ${editingUser.name}` : "Create User or Admin"}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {editingUser ? "Update account information and permissions" : "Provide details for the new account"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600 text-lg font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl border border-red-200 bg-red-50 text-red-700 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSaveUser} className="space-y-4 text-sm">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="e.g. Sarah Khan"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 text-gray-900"
                  />
                </div>
              </div>

              {/* Username & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                    Username
                  </label>
                  <input
                    type="text"
                    name="username"
                    placeholder="e.g. sarahkhan"
                    value={formData.username}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 text-gray-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      name="phone"
                      placeholder="e.g. +923001234567"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 text-gray-900"
                    />
                  </div>
                </div>
              </div>

              {/* Email Address */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="admin@example.com"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 text-gray-900"
                  />
                </div>
              </div>

              {/* Password & Confirm Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                    Password {editingUser ? <span className="text-gray-400 font-normal">(Leave blank to keep unchanged)</span> : <span className="text-red-500">*</span>}
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={handleInputChange}
                      className="w-full pl-10 pr-10 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 text-gray-900"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition cursor-pointer p-1"
                      title={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4 text-purple-600" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      placeholder="••••••••"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      className="w-full pl-10 pr-10 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 text-gray-900"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition cursor-pointer p-1"
                      title={showConfirmPassword ? "Hide password" : "Show password"}
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4 text-purple-600" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Account Role */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                  Account Role
                </label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 text-gray-900 bg-white font-medium"
                >
                  <option value="admin">Admin (Product & Banner Management Access)</option>
                  <option value="superadmin">SuperAdmin (Full Control + User Management)</option>
                  <option value="student">User / Customer</option>
                </select>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-5 py-2.5 text-xs font-bold uppercase tracking-wider border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 text-xs font-bold uppercase tracking-wider bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-lg shadow-purple-200 transition cursor-pointer flex items-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Saving...
                    </>
                  ) : editingUser ? (
                    "Update Account"
                  ) : (
                    "Create Account"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <FooterSection />
    </div>
  );
};

export default AdminUsers;
