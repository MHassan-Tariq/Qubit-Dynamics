import React, { useEffect, useState } from "react";
import axios from "axios";
import { BookPlus, Loader2, AlertCircle, Eye, Trash2, X } from "lucide-react";
import Navbar from "../Components/Navbar.jsx";
import FooterSection from "../Components/FooterSection.jsx";
import { tokenStorage } from "../utils/api.js";
import { WhatsAppConfigBox } from "./AdminDashboard.jsx";
import { CategoryManager } from "../Components/CategoryManager.jsx";
import { useApparelCategories } from "../utils/categories.js";
import { FabricManager } from "../Components/FabricManager.jsx";
import { useApparelFabrics } from "../utils/fabrics.js";

const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";
const initialCourse = {
  title: "",
  description: "",
  duration: "In Stock",
  level: "Pashmina / Kashmiri Shawl",
  category: "Shawls",
  price: "",
  originalPrice: "",
  discount: "",
  images: "",
  whatYoullLearn: "",
  requirements: "",
  imageUrl: "",
  imagePublicId: "",
  videoUrl: "",
  videoPublicId: ""
};

const ADMIN_CATEGORIES = [
  "All",
  "Shawls",
  "Silk Collection",
  "Winter Collection",
  "Summer Collection"
];

const AdminCourses = () => {
  const { categories: dynamicCategories } = useApparelCategories();
  const { fabrics: dynamicFabrics } = useApparelFabrics();
  const [activeManagerTab, setActiveManagerTab] = useState("categories");
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formState, setFormState] = useState(initialCourse);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState("All");
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageError, setImageError] = useState("");
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoEta, setVideoEta] = useState('');
  const [videoError, setVideoError] = useState("");
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [deletingId, setDeletingId] = useState("");
  const [editingCourseId, setEditingCourseId] = useState(null);
  const [mediaNotice, setMediaNotice] = useState({ type: 'info', message: '' });

  const isEditing = Boolean(editingCourseId);

  useEffect(() => {
    // Read ?category= URL parameter to prefill category
    const params = new URLSearchParams(window.location.search);
    const cat = params.get("category");
    if (cat) {
      setFormState((prev) => ({ ...prev, category: cat }));
      setActiveCategoryFilter(cat);
    } else if (dynamicCategories.length > 0 && !formState.category) {
      setFormState((prev) => ({ ...prev, category: dynamicCategories[0] }));
    }
  }, [dynamicCategories]);

  useEffect(() => {
    if (dynamicFabrics.length > 0 && !formState.level) {
      setFormState((prev) => ({ ...prev, level: dynamicFabrics[0] }));
    }
  }, [dynamicFabrics]);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const { data } = await axios.get(`${API_BASE_URL}/courses`);
        setCourses(data.courses || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load courses");
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setImageError("");
    setVideoError("");
    setMediaNotice({ type: 'info', message: '' });
    setSaving(true);

    try {
      const token = tokenStorage.get();
      const headers = {
        Authorization: token ? `Bearer ${token}` : undefined
      };

      let data;
      if (isEditing) {
        const response = await axios.put(
          `${API_BASE_URL}/courses/${editingCourseId}`,
          formState,
          { headers }
        );
        data = response.data;
        setCourses((prev) =>
          prev.map((course) => (course._id === data.course._id ? data.course : course))
        );
        setSelectedCourse(data.course);
        setEditingCourseId(null);
      } else {
        const response = await axios.post(
          `${API_BASE_URL}/courses`,
          formState,
          { headers }
        );
        data = response.data;
        setCourses((prev) => [data.course, ...prev]);
      }

      setFormState(initialCourse);
      setMediaNotice({ type: 'info', message: '' });
      setVideoProgress(0);
      setVideoEta('');
    } catch (err) {
      setError(
        err.response?.data?.message || (isEditing ? "Failed to update course" : "Failed to create course")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleViewCourse = (course) => {
    setSelectedCourse(course);
  };

  const handleEditCourse = (course) => {
    setEditingCourseId(course._id);
    setFormState({
      title: course.title || "",
      description: course.description || "",
      duration: course.duration || "In Stock",
      level: course.level || "Pashmina / Kashmiri Shawl",
      category: course.category || "Shawls",
      price: course.price !== undefined && course.price !== null ? course.price.toString() : "",
      originalPrice: course.originalPrice !== undefined && course.originalPrice !== null ? course.originalPrice.toString() : "",
      discount: course.discount || "",
      images: Array.isArray(course.images) ? course.images.join("\n") : "",
      whatYoullLearn: Array.isArray(course.whatYoullLearn) ? course.whatYoullLearn.join("\n") : "",
      requirements: Array.isArray(course.requirements) ? course.requirements.join("\n") : "",
      imageUrl: course.imageUrl || "",
      imagePublicId: course.imagePublicId || "",
      videoUrl: course.videoUrl || "",
      videoPublicId: course.videoPublicId || ""
    });
    setSelectedCourse(course);
  };

  const handleCancelEdit = () => {
    setEditingCourseId(null);
    setFormState(initialCourse);
    setImageError("");
    setVideoError("");
    setMediaNotice({ type: 'info', message: '' });
    setVideoProgress(0);
    setVideoEta('');
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course?')) {
      return;
    }

    setDeletingId(courseId);
    setError("");

    try {
      const token = tokenStorage.get();
      await axios.delete(`${API_BASE_URL}/courses/${courseId}`, {
        headers: {
          Authorization: token ? `Bearer ${token}` : undefined
        }
      });

      setCourses((prev) => prev.filter((course) => course._id !== courseId));

      if (selectedCourse && selectedCourse._id === courseId) {
        setSelectedCourse(null);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete course");
    } finally {
      setDeletingId("");
    }
  };

  const handleImageUpload = async (event) => {
    const inputEl = event.target;
    const file = inputEl.files?.[0];
    if (!file) return;

    if (uploadingVideo) {
      setImageError('Please wait for the current video upload to finish.');
      return;
    }

    if (!file.type.startsWith('image/')) {
      setImageError('Please upload a valid image file.');
      return;
    }

    setUploadingImage(true);
    setImageError("");
    setVideoError("");
    setMediaNotice({ type: 'info', message: '' });
    try {
      const token = tokenStorage.get();
      const formData = new FormData();
      formData.append('image', file);
      const { data } = await axios.post(`${API_BASE_URL}/courses/upload`, formData, {
        headers: {
          Authorization: token ? `Bearer ${token}` : undefined,
          'Content-Type': 'multipart/form-data'
        }
      });

      setFormState((prev) => ({
        ...prev,
        imageUrl: data.imageUrl,
        imagePublicId: data.imagePublicId,
        videoUrl: prev.videoUrl,
        videoPublicId: prev.videoPublicId
      }));
      setSelectedCourse((prev) =>
        prev
          ? {
              ...prev,
              imageUrl: data.imageUrl,
              imagePublicId: data.imagePublicId,
              videoUrl: prev.videoUrl,
              videoPublicId: prev.videoPublicId
            }
          : prev
      );
      setMediaNotice({ type: 'info', message: 'Cover image uploaded successfully.' });
      setVideoProgress(0);
      setVideoEta('');
    } catch (err) {
      setImageError(err.response?.data?.message || 'Failed to upload image');
      setMediaNotice({ type: 'error', message: err.response?.data?.message || 'Failed to upload image. Try again with a smaller file or different format.' });
    } finally {
      setUploadingImage(false);
      inputEl.value = '';
    }
  };

  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [galleryError, setGalleryError] = useState("");

  const handleMultipleImagesUpload = async (event) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    setUploadingGallery(true);
    setGalleryError("");

    try {
      const token = tokenStorage.get();
      const formData = new FormData();
      files.forEach((file) => formData.append("images", file));

      const { data } = await axios.post(`${API_BASE_URL}/courses/upload-multiple`, formData, {
        headers: {
          Authorization: token ? `Bearer ${token}` : undefined,
          "Content-Type": "multipart/form-data"
        }
      });

      const newUrls = data.images || [];
      const currentList = formState.images
        ? formState.images.split("\n").map((s) => s.trim()).filter(Boolean)
        : [];
      const combined = [...currentList, ...newUrls];

      setFormState((prev) => ({
        ...prev,
        images: combined.join("\n")
      }));
      setMediaNotice({ type: "info", message: `${newUrls.length} gallery photos uploaded successfully.` });
    } catch (err) {
      setGalleryError(err.response?.data?.message || "Failed to upload gallery photos");
      setMediaNotice({ type: "error", message: err.response?.data?.message || "Failed to upload gallery photos." });
    } finally {
      setUploadingGallery(false);
      event.target.value = "";
    }
  };

  const handleRemoveGalleryImage = (indexToRemove) => {
    const currentList = formState.images
      ? formState.images.split("\n").map((s) => s.trim()).filter(Boolean)
      : [];
    const updated = currentList.filter((_, idx) => idx !== indexToRemove);
    setFormState((prev) => ({
      ...prev,
      images: updated.join("\n")
    }));
  };

  const handleVideoUpload = async (event) => {
    const inputEl = event.target;
    const file = inputEl.files?.[0];
    if (!file) return;

    if (uploadingImage) {
      setVideoError('Please wait for the current image upload to finish.');
      return;
    }

    if (!file.type.startsWith('video/')) {
      setVideoError('Please upload a valid video file.');
      return;
    }

    setUploadingVideo(true);
    setVideoError("");
    setVideoProgress(0);
    setVideoEta('');
    setMediaNotice({ type: 'info', message: '' });
    setImageError('');
    const uploadStart = Date.now();

    try {
      const token = tokenStorage.get();
      const formData = new FormData();
      formData.append('video', file);

      const { data } = await axios.post(`${API_BASE_URL}/courses/upload/video`, formData, {
        headers: {
          Authorization: token ? `Bearer ${token}` : undefined,
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
          if (!progressEvent.total) return;
          const loaded = progressEvent.loaded;
          const total = progressEvent.total;
          const percent = Math.round((loaded / total) * 100);
          setVideoProgress(percent);

          const elapsed = Date.now() - uploadStart;
          const speed = loaded / (elapsed / 1000); // bytes/sec
          if (speed > 0) {
            const remainingBytes = total - loaded;
            const secondsRemaining = remainingBytes / speed;
            if (Number.isFinite(secondsRemaining)) {
              const mins = Math.floor(secondsRemaining / 60);
              const secs = Math.max(0, Math.round(secondsRemaining % 60));
              setVideoEta(
                mins > 0
                  ? `${mins}m ${secs < 10 ? '0' : ''}${secs}s remaining`
                  : `${secs}s remaining`
              );
            }
          }
        }
      });

      setFormState((prev) => ({
        ...prev,
        videoUrl: data.videoUrl,
        videoPublicId: data.videoPublicId
      }));
      setSelectedCourse((prev) =>
        prev
          ? {
              ...prev,
              videoUrl: data.videoUrl,
              videoPublicId: data.videoPublicId
            }
          : prev
      );
      setVideoProgress(100);
      setVideoEta('');
      setMediaNotice({ type: 'info', message: 'Intro video uploaded successfully.' });
    } catch (err) {
      setVideoError(err.response?.data?.message || 'Failed to upload video');
      setMediaNotice({ type: 'error', message: err.response?.data?.message || 'Failed to upload video. Try again with a smaller file or supported format.' });
    } finally {
      setUploadingVideo(false);
      inputEl.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <main className="flex-1 py-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-gray-900">Apparel Inventory Management</h1>
            <p className="mt-2 text-sm text-gray-600">
              Add new fashion products, manage stock availability, and update pricing in real time.
            </p>
          </div>
        </header>

        {/* WhatsApp Store Number Setting */}
        <div className="mb-8 p-5 bg-emerald-50/60 border border-emerald-200 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5 mb-1">
              📱 WhatsApp Order Phone Number
            </div>
            <p className="text-xs text-gray-600">
              Enter the store WhatsApp number where customer order inquiries will be received.
            </p>
          </div>
          <WhatsAppConfigBox />
        </div>

        {/* Dynamic Dropdown Options Manager Section (Categories & Fabrics) */}
        <div id="dropdown-options-manager" className="mb-8">
          <div className="flex items-center gap-2 mb-3 bg-gray-200/70 p-1.5 rounded-2xl w-fit">
            <button
              type="button"
              onClick={() => setActiveManagerTab("categories")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                activeManagerTab === "categories"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              🏷️ Product Categories ({dynamicCategories.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveManagerTab("fabrics")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                activeManagerTab === "fabrics"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              🧵 Fabric / Outfit Materials ({dynamicFabrics.length})
            </button>
          </div>

          {activeManagerTab === "categories" ? (
            <CategoryManager courses={courses} />
          ) : (
            <FabricManager courses={courses} />
          )}
        </div>

        <div className="bg-white rounded-3xl shadow-lg shadow-gray-200/70 border border-gray-200 mb-10">
          <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <BookPlus className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                {isEditing ? "Edit apparel product" : "Add a new apparel product"}
              </h2>
              <p className="text-xs text-gray-500">
                {isEditing
                  ? "Update product information, fabric details, or price and save changes."
                  : "Provide product details, fabric specs, and publish instantly."}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 px-6 py-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Product Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formState.title}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-emerald-500 focus:ring-emerald-500"
                  placeholder="e.g. QEC-02 ANA — Black Embroidered Co-Ord Set"
                />
              </div>
              <div className="sm:col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Availability / Stock *</label>
                <input
                  type="text"
                  name="duration"
                  value={formState.duration}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-emerald-500 focus:ring-emerald-500"
                  placeholder="e.g. In Stock / Pre-Order"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                <textarea
                  name="description"
                  value={formState.description}
                  onChange={handleChange}
                  required
                  rows={4}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-emerald-500 focus:ring-emerald-500"
                  placeholder="Describe the fabric, embroidery details, fit, and washing instructions."
                />
              </div>
              <div className="sm:col-span-1">
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-sm font-medium text-gray-700">Fabric / Outfit Material</label>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveManagerTab("fabrics");
                      document.getElementById("dropdown-options-manager")?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="text-xs text-emerald-700 hover:text-emerald-900 font-semibold hover:underline cursor-pointer"
                  >
                    ⚙️ Manage Fabrics
                  </button>
                </div>
                <select
                  name="level"
                  value={formState.level || (dynamicFabrics[0] || "")}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-emerald-500 focus:ring-emerald-500 font-medium text-gray-900 cursor-pointer shadow-xs"
                >
                  {dynamicFabrics.map((fab) => (
                    <option key={fab} value={fab}>
                      {fab}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-[11px] text-gray-500">
                  Options & order are managed in the Fabric Manager above.
                </p>
              </div>
              <div className="sm:col-span-1">
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-sm font-medium text-gray-700">
                    Product Category / Portion *
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveManagerTab("categories");
                      document.getElementById("dropdown-options-manager")?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="text-xs text-emerald-700 hover:text-emerald-900 font-semibold hover:underline cursor-pointer"
                  >
                    ⚙️ Manage Categories
                  </button>
                </div>
                <select
                  name="category"
                  value={formState.category || (dynamicCategories[0] || "")}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-emerald-300 bg-white px-4 py-3 text-sm focus:border-emerald-500 focus:ring-emerald-500 font-semibold text-gray-900 cursor-pointer shadow-xs"
                >
                  {dynamicCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-[11px] text-gray-500">
                  Options & order are managed in the Category Manager above.
                </p>
              </div>
              <div className="sm:col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Selling Price (PKR / Rs.) *</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  name="price"
                  value={formState.price}
                  onChange={handleChange}
                  placeholder="e.g. 4950"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>
              <div className="sm:col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Original Price / Cut Offer Price (PKR / Rs.)</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  name="originalPrice"
                  value={formState.originalPrice}
                  onChange={handleChange}
                  placeholder="e.g. 9900 (Strikethrough price)"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>
              <div className="sm:col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Sale Tag / Discount Badge</label>
                <input
                  type="text"
                  name="discount"
                  value={formState.discount}
                  onChange={handleChange}
                  placeholder="e.g. -50% OFF or BESTSELLER or HOT"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Product cover image</label>
                <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
                  <label className="flex items-center justify-center w-full sm:w-auto px-5 py-2.5 rounded-full border border-dashed border-emerald-300 bg-emerald-50/60 text-sm font-medium text-emerald-600 cursor-pointer hover:bg-emerald-100 transition">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageUpload}
                    />
                    {uploadingImage ? 'Uploading…' : 'Upload product photo'}
                  </label>
                  {formState.imageUrl && (
                    <div className="relative h-20 w-32 overflow-hidden rounded-xl border border-gray-200">
                      <img
                        src={formState.imageUrl}
                        alt="Product cover"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                </div>
                {imageError && (
                  <p className="mt-2 text-xs text-red-500">{imageError}</p>
                )}
                <div className="mt-5 p-4 bg-gray-50 border border-gray-200 rounded-2xl space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <label className="block text-sm font-semibold text-gray-900">
                        Additional Gallery Photos (Select Multiple Outfit Angles)
                      </label>
                      <p className="text-xs text-gray-500">Select multiple photo files at once from your computer.</p>
                    </div>
                    <label className="inline-flex items-center justify-center px-5 py-2.5 rounded-full border border-dashed border-emerald-400 bg-emerald-50 text-xs font-bold text-emerald-700 cursor-pointer hover:bg-emerald-100 transition shadow-sm">
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={handleMultipleImagesUpload}
                      />
                      {uploadingGallery ? 'Uploading Photos…' : '+ Upload Multiple Photos'}
                    </label>
                  </div>

                  {galleryError && <p className="text-xs text-red-500 font-medium">{galleryError}</p>}

                  {/* Live Visual Previews of Uploaded Gallery Images */}
                  {formState.images && (
                    <div className="pt-2">
                      <p className="text-xs font-semibold text-gray-600 mb-2">Uploaded Gallery Angles:</p>
                      <div className="flex flex-wrap gap-3">
                        {formState.images.split("\n").map((s) => s.trim()).filter(Boolean).map((url, idx) => (
                          <div key={idx} className="relative h-20 w-20 rounded-xl overflow-hidden border border-gray-300 shadow-sm group bg-white">
                            <img src={url} alt={`Gallery ${idx + 1}`} className="h-full w-full object-cover" />
                            <button
                              type="button"
                              onClick={() => handleRemoveGalleryImage(idx)}
                              className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1 shadow hover:bg-red-700 transition"
                              title="Remove Photo"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="pt-2">
                    <label className="block text-xs font-medium text-gray-500 mb-1">Photo URLs list (Editable):</label>
                    <textarea
                      name="images"
                      value={formState.images}
                      onChange={handleChange}
                      rows={2}
                      placeholder="Image URLs will appear here automatically when uploaded..."
                      className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs text-gray-600 focus:border-emerald-500 focus:ring-emerald-500 font-mono"
                    />
                  </div>
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Package Highlights / Inclusions</label>
                <textarea
                  name="whatYoullLearn"
                  value={formState.whatYoullLearn}
                  onChange={handleChange}
                  rows={4}
                  placeholder="List fabric specs & dupatta details (one per line)"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Care Instructions & Notes</label>
                <textarea
                  name="requirements"
                  value={formState.requirements}
                  onChange={handleChange}
                  rows={3}
                  placeholder="e.g. Dry Clean Only, Do not bleach (one per line)"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>
            </div>
            {mediaNotice.message && (
              <div
                className={`sm:col-span-2 text-xs ${
                  mediaNotice.type === 'error' ? 'text-red-600' : 'text-blue-600'
                }`}
              >
                {mediaNotice.message}
              </div>
            )}

            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                <AlertCircle className="h-4 w-4" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-3">
              {isEditing && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="inline-flex items-center justify-center rounded-full border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-100 transition"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center rounded-full bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-200/40 hover:bg-emerald-600 transition disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Saving
                  </>
                ) : (
                  isEditing ? "Save changes" : "Publish product"
                )}
              </button>
            </div>
          </form>
        </div>

        <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <div className="bg-white rounded-3xl shadow-lg shadow-gray-200/70 border border-gray-200 overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Apparel Product Catalog</h2>
                <p className="text-xs text-gray-500">Organized across the 4 signature portions</p>
              </div>
              <span className="text-xs font-semibold px-3 py-1 bg-gray-100 text-gray-700 rounded-full w-fit">
                {courses.length} total products
              </span>
            </div>

            {/* Category Filter Pills in Admin */}
            <div className="px-6 py-3 bg-gray-50/70 border-b border-gray-100 flex items-center gap-2 overflow-x-auto">
              {["All", ...dynamicCategories].map((catName) => {
                const count = catName === "All"
                  ? courses.length
                  : courses.filter(c => (c.category || "").toLowerCase() === catName.toLowerCase()).length;

                return (
                  <button
                    key={catName}
                    type="button"
                    onClick={() => setActiveCategoryFilter(catName)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                      activeCategoryFilter === catName
                        ? "bg-black text-white shadow-sm"
                        : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-100"
                    }`}
                  >
                    {catName} ({count})
                  </button>
                );
              })}
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="h-6 w-6 animate-spin text-emerald-500" />
              </div>
            ) : (() => {
              const displayedCourses = activeCategoryFilter === "All"
                ? courses
                : courses.filter(c => (c.category || "").toLowerCase() === activeCategoryFilter.toLowerCase());

              if (displayedCourses.length === 0) {
                return (
                  <div className="px-6 py-12 text-center text-sm text-gray-500 space-y-2">
                    <p className="font-medium text-gray-700">
                      {activeCategoryFilter === "All"
                        ? "No products added yet."
                        : `No products in "${activeCategoryFilter}" yet.`}
                    </p>
                    <p className="text-xs text-gray-400">
                      Fill out the form above and click "Publish product" to add your first item to this portion.
                    </p>
                  </div>
                );
              }

              return (
                <ul className="divide-y divide-gray-100">
                  {displayedCourses.map((course) => (
                  <li key={course._id} className="px-6 py-5">
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                          <h3 className="text-base font-semibold text-gray-900">{course.title}</h3>
                          <p className="mt-1 text-sm text-gray-600 line-clamp-2">{course.description}</p>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-gray-500">
                          <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-emerald-700 font-medium">
                            {course.level || "Beginner"}
                          </span>
                          {course.category && (
                            <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-blue-700 font-medium">
                              {course.category}
                            </span>
                          )}
                          <span>{course.duration}</span>
                          {course.price !== undefined && course.price !== null && (
                            <span className="font-semibold text-emerald-600">
                              Rs. {Number(course.price).toLocaleString('en-PK')}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="overflow-hidden rounded-xl border border-gray-100 bg-gray-100 flex items-center justify-center">
                        {course.imageUrl ? (
                          <img
                            src={course.imageUrl}
                            alt={course.title}
                            className="h-36 w-full object-cover"
                          />
                        ) : (
                          <span className="text-xs text-gray-400">No image</span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 flex-wrap">
                        <button
                          onClick={() => handleViewCourse(course)}
                          className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-4 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 transition"
                        >
                          <Eye className="h-4 w-4" /> View details
                        </button>
                        <button
                          onClick={() => handleEditCourse(course)}
                          className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-sm font-medium text-emerald-600 hover:bg-emerald-100 transition"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteCourse(course._id)}
                          disabled={deletingId === course._id}
                          className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-1.5 text-sm font-medium text-red-600 hover:bg-red-100 transition disabled:opacity-60"
                        >
                          {deletingId === course._id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                          Delete
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            );
          })()}
        </div>

          <div className="bg-white rounded-3xl shadow-lg shadow-gray-200/70 border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Course details</h3>
              {selectedCourse && (
                <button
                  onClick={() => setSelectedCourse(null)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-gray-700"
                >
                  <X className="h-4 w-4" /> Close
                </button>
              )}
            </div>

            {selectedCourse ? (
              <div className="space-y-3 text-sm text-gray-600">
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-gray-100 flex items-center justify-center">
                  {selectedCourse.imageUrl ? (
                    <img
                      src={selectedCourse.imageUrl}
                      alt={selectedCourse.title}
                      className="w-full object-cover"
                    />
                  ) : (
                    <span className="text-xs text-gray-400">No image</span>
                  )}
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-400">Title</p>
                  <p className="text-base font-semibold text-gray-900">{selectedCourse.title}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-400">Description</p>
                  <p className="leading-relaxed">{selectedCourse.description}</p>
                </div>
                <div className="flex flex-wrap gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-gray-400">Category</p>
                    <p className="font-medium text-gray-900">{selectedCourse.category || 'General'}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-gray-400">Price</p>
                    <p className="font-medium text-gray-900">${Number(selectedCourse.price || 0).toFixed(2)}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-gray-400">Duration</p>
                    <p className="font-medium text-gray-900">{selectedCourse.duration}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-gray-400">Level</p>
                    <p className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-emerald-700 font-medium">
                      {selectedCourse.level || 'Beginner'}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-400">Created</p>
                  <p>{new Date(selectedCourse.createdAt).toLocaleString()}</p>
                </div>
                {Array.isArray(selectedCourse.whatYoullLearn) && selectedCourse.whatYoullLearn.length > 0 && (
                  <div>
                    <p className="text-xs uppercase tracking-wide text-gray-400">What you'll learn</p>
                    <ul className="mt-1 space-y-1 list-disc list-inside">
                      {selectedCourse.whatYoullLearn.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {Array.isArray(selectedCourse.requirements) && selectedCourse.requirements.length > 0 && (
                  <div>
                    <p className="text-xs uppercase tracking-wide text-gray-400">Requirements</p>
                    <ul className="mt-1 space-y-1 list-disc list-inside">
                      {selectedCourse.requirements.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="pt-2">
                  <button
                    onClick={() => handleEditCourse(selectedCourse)}
                    className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-sm font-medium text-emerald-600 hover:bg-emerald-100 transition"
                  >
                    Edit course
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                Select a course to preview full details or manage its enrollment settings.
              </p>
            )}
          </div>
        </div>
        </div>
      </main>
      <FooterSection />
    </div>
  );
};

export default AdminCourses;
