import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Navbar from "../Components/Navbar.jsx";
import FooterSection from "../Components/FooterSection.jsx";
import {
  UsersRound,
  BookOpenCheck,
  BarChart3,
  Settings,
  CalendarClock,
  MailCheck,
  ShieldCheck,
  Loader2,
  Sparkles,
  Check,
  Plus,
  Trash2,
  Layers,
  AlertCircle
} from "lucide-react";
import { fetchCourses } from "../utils/api.js";
import { getWhatsAppNumber, setWhatsAppNumber } from "../utils/whatsapp.js";
import { useApparelCategories } from "../utils/categories.js";
import { CategoryManager } from "../Components/CategoryManager.jsx";

export const WhatsAppConfigBox = () => {
  const [waNumber, setWaNumber] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setWaNumber(getWhatsAppNumber());
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    setWhatsAppNumber(waNumber);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <form onSubmit={handleSave} className="flex items-center gap-2 bg-white p-2 rounded-2xl border border-emerald-300 shadow-sm w-full sm:w-auto">
      <input
        type="text"
        placeholder="e.g. 923001234567"
        value={waNumber}
        onChange={(e) => setWaNumber(e.target.value)}
        className="px-4 py-2 text-xs font-mono border border-gray-200 rounded-xl focus:outline-none focus:border-emerald-500 w-full sm:w-48 text-gray-900"
      />
      <button
        type="submit"
        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase rounded-xl transition flex items-center gap-1 cursor-pointer whitespace-nowrap"
      >
        {savedNotice ? (
          <>
            <Check className="h-3.5 w-3.5" /> Saved!
          </>
        ) : (
          "Save Number"
        )}
      </button>
    </form>
  );
};

const statCards = [
  {
    label: "Active Students",
    value: "12,480",
    change: "+12.5%",
    icon: UsersRound,
    tone: "bg-emerald-500/15 text-emerald-300"
  },
  {
    label: "Published Courses",
    value: "128",
    change: "+4 new",
    icon: BookOpenCheck,
    tone: "bg-cyan-500/15 text-cyan-300"
  },
  {
    label: "Monthly Revenue",
    value: "$86.4k",
    change: "+8.1%",
    icon: BarChart3,
    tone: "bg-sky-500/15 text-sky-300"
  },
  {
    label: "System Health",
    value: "Operational",
    change: "99.9% uptime",
    icon: ShieldCheck,
    tone: "bg-purple-500/15 text-purple-300"
  }
];

const quickLinks = [
  {
    title: "Course Management",
    description: "Create, update, or archive learning tracks and cohorts.",
    action: "Manage Courses",
    icon: Settings
  },
  {
    title: "Schedule & Events",
    description: "Plan upcoming live sessions, workshops, and assessments.",
    action: "View Calendar",
    icon: CalendarClock
  },
  {
    title: "Communication",
    description: "Send announcements and automate onboarding emails.",
    action: "Open Messaging",
    icon: MailCheck
  }
];

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const {
    categories: dynamicCategories,
    addCategory,
    removeCategory,
    saveStatus,
    loading: catLoading
  } = useApparelCategories();
  const [courses, setCourses] = useState([]);
  const [courseLoading, setCourseLoading] = useState(true);
  const [courseError, setCourseError] = useState("");
  const [showManager, setShowManager] = useState(false);
  const [inlineCatName, setInlineCatName] = useState("");
  const [catActionError, setCatActionError] = useState("");
  const [deletingCat, setDeletingCat] = useState("");

  const handleInlineAddCategory = async (e) => {
    if (e) e.preventDefault();
    setCatActionError("");
    const trimmed = inlineCatName.trim();
    if (!trimmed) {
      setCatActionError("Please enter a category name");
      return;
    }
    try {
      await addCategory(trimmed);
      setInlineCatName("");
    } catch (err) {
      setCatActionError(err.message || "Failed to create category");
    }
  };

  const handleDeleteCategory = async (catName) => {
    setCatActionError("");
    const count = courses.filter(
      c => (c.category || "").toLowerCase() === catName.toLowerCase()
    ).length;

    const confirmMsg = count > 0
      ? `Notice: There are currently ${count} product(s) assigned to "${catName}".\n\nDeleting will remove it from the dropdown and portions. Existing products will retain their data.\n\nDo you want to delete "${catName}"?`
      : `Are you sure you want to delete "${catName}"?`;

    if (!window.confirm(confirmMsg)) return;

    try {
      setDeletingCat(catName);
      await removeCategory(catName);
    } catch (err) {
      setCatActionError(err.message || "Failed to delete category");
    } finally {
      setDeletingCat("");
    }
  };

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const data = await fetchCourses();
        setCourses(data.courses || []);
      } catch (err) {
        setCourseError(err.message || "Unable to load courses");
      } finally {
        setCourseLoading(false);
      }
    };

    loadCourses();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex flex-col">
      <Navbar />
      <main className="flex-1 px-4 sm:px-8 lg:px-12 py-10 lg:py-14">
        <header className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-12">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-gray-500 mb-2">Admin & SuperAdmin Control Center</p>
            <h1 className="text-3xl sm:text-4xl font-semibold text-gray-900">Welcome back{user ? `, ${user.name}` : ""}</h1>
            <p className="mt-3 text-gray-600 max-w-2xl text-sm sm:text-base">
              Monitor inventory performance, review sales, and manage your luxury apparel catalog quickly with your personalized control panel.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => navigate("/" )}
              className="inline-flex items-center rounded-full border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium shadow-sm hover:bg-gray-50 transition cursor-pointer"
            >
              Go to site
            </button>
            {user?.role === "superadmin" && (
              <button
                onClick={() => navigate("/admin/users")}
                className="inline-flex items-center rounded-full border border-purple-300 bg-purple-50 px-5 py-2.5 text-sm font-semibold text-purple-900 shadow-sm hover:bg-purple-100 transition cursor-pointer"
              >
                👑 Users & Admins
              </button>
            )}
            <button
              onClick={() => navigate("/admin/banners")}
              className="inline-flex items-center rounded-full border border-amber-300 bg-amber-50 px-5 py-2.5 text-sm font-semibold text-amber-900 shadow-sm hover:bg-amber-100 transition cursor-pointer"
            >
              ✨ Header Banners
            </button>
            <button
              onClick={() => navigate("/admin/courses")}
              className="inline-flex items-center rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-200/40 hover:bg-emerald-600 transition cursor-pointer"
            >
              Add products
            </button>
          </div>
        </header>

        {/* SuperAdmin User & Admin Management Card (Visible to SuperAdmin Only) */}
        {user?.role === "superadmin" && (
          <section className="mb-10 rounded-3xl border border-purple-200 bg-purple-50/60 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 text-purple-900 text-xs font-bold uppercase tracking-wider">
                  👑 SuperAdmin Controls
                </div>
                <h2 className="text-xl font-bold text-gray-900">User & Admin Account Control Center</h2>
                <p className="text-xs text-gray-600">
                  Create new admin accounts, configure usernames and phone numbers, suspend access, or delete user accounts.
                </p>
              </div>
              
              <button
                onClick={() => navigate("/admin/users")}
                className="px-5 py-3 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold uppercase tracking-wider rounded-2xl transition shadow-lg shadow-purple-200 flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <UsersRound className="h-4 w-4" /> Manage Users & Admins
              </button>
            </div>
          </section>
        )}

        {/* WhatsApp Store Order Number Config Card */}
        <section className="mb-10 rounded-3xl border border-emerald-200 bg-emerald-50/50 p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider">
                📱 WhatsApp Store Integration
              </div>
              <h2 className="text-xl font-bold text-gray-900">WhatsApp Order Phone Number</h2>
              <p className="text-xs text-gray-600">
                Customers clicking "Order on WhatsApp" on any product page will be redirected to this number with prefilled outfit details and photos.
              </p>
            </div>
            
            <WhatsAppConfigBox />
          </div>
        </section>

        {/* Banners & Auth Images Management Card */}
        <section className="mb-10 rounded-3xl border border-amber-200 bg-amber-50/60 p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold uppercase tracking-wider">
                ✨ Hero Slider & Auth Banners
              </div>
              <h2 className="text-xl font-bold text-gray-900">Manage Website Banners & Images</h2>
              <p className="text-xs text-gray-600">
                Upload custom high-res photos, headlines, and descriptions for the Homepage Header Slider as well as the Login & Register page side panels.
              </p>
            </div>
            
            <button
              onClick={() => navigate("/admin/banners")}
              className="px-5 py-3 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold uppercase tracking-wider rounded-2xl transition shadow-lg shadow-amber-200 flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="h-4 w-4" /> Manage Banners
            </button>
          </div>
        </section>

        {/* Dynamic Categories Quick Management */}
        <section className="mb-10">
          <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                Apparel Portions & Categories ({dynamicCategories.length})
              </h2>
              <p className="text-xs text-gray-500">
                Create new categories, delete portions, and manage products for each product line.
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setShowManager(prev => !prev)}
                className="text-xs font-bold text-gray-700 bg-white hover:bg-gray-50 border border-gray-300 px-3.5 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow-xs"
              >
                <Layers className="h-3.5 w-3.5" />
                {showManager ? "Hide Sequence Manager" : "Reorder & Sequence"}
              </button>
            </div>
          </div>

          {/* Quick Create New Category Inline Form */}
          <form
            onSubmit={handleInlineAddCategory}
            className="mb-5 p-4 bg-white rounded-2xl border border-gray-200/90 shadow-sm flex flex-col sm:flex-row items-center gap-3"
          >
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-700 whitespace-nowrap">
              <Plus className="h-4 w-4 text-emerald-600" />
              <span>Create New Category:</span>
            </div>
            <div className="relative flex-1 w-full">
              <input
                type="text"
                value={inlineCatName}
                onChange={(e) => {
                  setInlineCatName(e.target.value);
                  if (catActionError) setCatActionError("");
                }}
                placeholder="Enter category name (e.g. Velvet Pret, Formal Luxury, Unstitched Lawn...)"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-xs sm:text-sm text-gray-900 focus:bg-white focus:border-black focus:outline-none transition shadow-xs"
              />
            </div>
            <button
              type="submit"
              disabled={catLoading || !inlineCatName.trim()}
              className="w-full sm:w-auto px-5 py-2.5 bg-black hover:bg-neutral-800 disabled:opacity-50 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-2 shadow-xs cursor-pointer whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Category</span>
            </button>
          </form>

          {catActionError && (
            <div className="mb-4 flex items-center gap-2 text-xs font-medium text-red-600 bg-red-50 p-3 rounded-xl border border-red-200">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{catActionError}</span>
            </div>
          )}

          {saveStatus && (
            <div className="mb-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold animate-fade-in">
              <Check className="h-3.5 w-3.5" />
              <span>{saveStatus}</span>
            </div>
          )}

          {/* Expandable Full Category Manager */}
          {showManager && (
            <div className="mb-6">
              <CategoryManager courses={courses} />
            </div>
          )}

          {/* Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {dynamicCategories.map((catName, idx) => {
              const count = courses.filter(
                c => (c.category || "").toLowerCase() === catName.toLowerCase()
              ).length;
              const badges = [
                "bg-rose-100 text-rose-800 border-rose-200",
                "bg-amber-100 text-amber-800 border-amber-200",
                "bg-sky-100 text-sky-800 border-sky-200",
                "bg-emerald-100 text-emerald-800 border-emerald-200",
                "bg-purple-100 text-purple-800 border-purple-200",
                "bg-indigo-100 text-indigo-800 border-indigo-200"
              ];
              const badgeStyle = badges[idx % badges.length];

              return (
                <div
                  key={catName}
                  className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4 relative group"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badgeStyle}`}>
                        PORTION #{idx + 1}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-gray-500">
                          {count} {count === 1 ? "item" : "items"}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(catName)}
                          disabled={dynamicCategories.length <= 1 || deletingCat === catName}
                          className="p-1 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                          title={`Delete "${catName}" category`}
                          aria-label={`Delete "${catName}" category`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <h3 className="font-semibold text-base text-gray-900">{catName}</h3>
                    <p className="text-xs text-gray-500 font-light">Inventory portion #{idx + 1}</p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                    <button
                      onClick={() => navigate(`/admin/courses?category=${encodeURIComponent(catName)}`)}
                      className="flex-1 py-2 px-3 bg-black hover:bg-neutral-800 text-white text-[11px] font-bold uppercase tracking-wider rounded-xl transition text-center cursor-pointer"
                    >
                      + Add Item
                    </button>
                    <button
                      onClick={() => navigate(`/admin/courses?category=${encodeURIComponent(catName)}`)}
                      className="py-2 px-3 bg-gray-100 hover:bg-gray-200 text-gray-700 text-[11px] font-semibold rounded-xl transition cursor-pointer"
                    >
                      View
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Quick Add Portion Card */}
            <div className="border-2 border-dashed border-gray-300 hover:border-black rounded-2xl p-5 flex flex-col justify-center items-center text-center space-y-3 bg-gray-50/50 hover:bg-white transition">
              <div className="h-10 w-10 rounded-full bg-gray-200/70 flex items-center justify-center text-gray-700">
                <Plus className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900">+ Add New Portion</h4>
                <p className="text-[11px] text-gray-500">Make another category</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const name = window.prompt("Enter new category name:");
                  if (name && name.trim()) {
                    addCategory(name.trim()).catch(err => alert(err.message));
                  }
                }}
                className="px-4 py-2 bg-black hover:bg-neutral-800 text-white text-[11px] font-bold uppercase tracking-wider rounded-xl transition cursor-pointer"
              >
                Create Now
              </button>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-gray-200 bg-white p-6 sm:p-8 shadow-lg shadow-gray-200/70">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Apparel catalog overview</h2>
              <p className="text-sm text-gray-500">A quick look at all published apparel items.</p>
            </div>
            <button
              onClick={() => navigate('/admin/courses')}
              className="text-sm font-semibold text-emerald-600 hover:text-emerald-700"
            >
              Manage products
            </button>
          </div>

          {courseLoading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-500" />
            </div>
          ) : courseError ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-6 text-sm text-red-600">
              {courseError}
            </div>
          ) : courses.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-200 px-4 py-10 text-center text-sm text-gray-500">
              No products found. Click "Manage products" to add one.
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-gray-100">
              <table className="min-w-full divide-y divide-gray-100 text-sm">
                <thead className="bg-gray-50 text-gray-600 uppercase tracking-wide text-xs">
                  <tr>
                    <th className="px-4 py-3 text-left">Apparel Product</th>
                    <th className="px-4 py-3 text-left">Category</th>
                    <th className="px-4 py-3 text-left">Fabric / Level</th>
                    <th className="px-4 py-3 text-left">Availability</th>
                    <th className="px-4 py-3 text-left">Price (PKR)</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {courses.map((course) => (
                    <tr key={course._id} className="hover:bg-gray-50">
                      <td className="px-4 py-4">
                        <div className="font-semibold text-gray-900 line-clamp-1">{course.title}</div>
                        <div className="text-xs text-gray-500 line-clamp-2">{course.description}</div>
                      </td>
                      <td className="px-4 py-4 text-gray-600">{course.category || 'General'}</td>
                      <td className="px-4 py-4 text-gray-600">{course.level || 'Ready to Wear'}</td>
                      <td className="px-4 py-4 text-gray-600">{course.duration || 'In Stock'}</td>
                      <td className="px-4 py-4 text-emerald-600 font-semibold">
                        Rs. {Number(course.price ?? 0).toLocaleString('en-PK')}
                      </td>
                      <td className="px-4 py-4 text-right">
                        <button
                          onClick={() => navigate(`/admin/courses`)}
                          className="text-sm font-semibold text-emerald-600 hover:text-emerald-700"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
      <FooterSection />
    </div>
  );
};

export default AdminDashboard;
