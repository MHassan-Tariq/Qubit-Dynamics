// API Configuration and Utility Functions
// This file handles all communication between frontend and backend

// API Base URL - Use environment variable VITE_API_URL, relative /api for production, or fallback to localhost
const API_BASE_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:9880/api');

/**
 * Helper function to make API requests
 */
async function apiRequest(endpoint, method = 'GET', data = null, token = null) {
  const url = `${API_BASE_URL}${endpoint}`;
  
  // Debug logging (remove in production)
  if (import.meta.env.DEV) {
    console.log(`🌐 API Request: ${method} ${url}`, data ? { data } : '');
  }
  
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  };

  // Add token to headers if provided or stored in localStorage
  const authToken = token || tokenStorage.get();
  if (authToken) {
    options.headers['Authorization'] = `Bearer ${authToken}`;
  }

  // Add body for POST/PUT requests
  if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
    options.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(url, options);
    console.log(response);
    
    // Check if response is JSON before parsing
    const contentType = response.headers.get('content-type');
    let result;
    console.log(result);
    
    if (contentType && contentType.includes('application/json')) {
      result = await response.json();
      console.log(result);
    } else {
      const text = await response.text();
      throw new Error(text || 'Server returned an invalid response');
    }

    if (!response.ok) {
      throw new Error(result.message || result.error || 'Something went wrong');
    }

    return result;
  } catch (error) {
    // Handle network errors
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      console.error('❌ Network Error:', error);
      console.error('💡 Make sure:');
      console.error('   1. Backend is running on http://localhost:9880');
      console.error('   2. Vite dev server is running');
      console.error('   3. No firewall blocking the connection');
      throw new Error('Cannot connect to server. Make sure the backend is running on http://localhost:9880');
    }
    // Re-throw other errors with their messages
    console.error('❌ API Error:', error);
    throw error;
  }
}

/**
 * Authentication API Functions
 */

// Register a new user
export const registerUser = async (userData) => {
  return apiRequest('/auth/register', 'POST', userData);
};

// Login user
export const loginUser = async (credentials) => {
  return apiRequest('/auth/login', 'POST', credentials);
};

// Example: Get protected user data (if you add this endpoint later)
export const getUserData = async (token) => {
  return apiRequest('/auth/user', 'GET', null, token);
};

/**
 * Forgot Password API Functions
 */

// Step 1: Send OTP to email
export const sendOTP = async (email) => {
  return apiRequest('/auth/forgot-password', 'POST', { email });
};

// Step 2: Verify OTP
export const verifyOTP = async (email, otp) => {
  return apiRequest('/auth/verify-otp', 'POST', { email, otp });
};

// Step 3: Reset Password
export const resetPassword = async (email, resetToken, newPassword) => {
  return apiRequest('/auth/reset-password', 'POST', { email, resetToken, newPassword });
};

// Courses
export const fetchCourses = async () => {
  return apiRequest('/courses', 'GET');
};

export const fetchCourse = async (id) => {
  return apiRequest(`/courses/${id}`, 'GET');
};

export const fetchCourseById = fetchCourse;

export const createCheckoutSession = async (items, token, customerEmail) => {
  return apiRequest(
    '/payments/create-checkout-session',
    'POST',
    { items, customerEmail },
    token
  );
};

// Blogs
export const fetchBlogs = async () => {
  return apiRequest('/blogs', 'GET');
};

export const fetchBlog = async (id) => {
  return apiRequest(`/blogs/${id}`, 'GET');
};

export const fetchBlogBySlug = async (slug) => {
  return apiRequest(`/blogs/slug/${slug}`, 'GET');
};

export const createBlog = async (blogData, token) => {
  return apiRequest('/blogs', 'POST', blogData, token);
};

export const updateBlog = async (id, blogData, token) => {
  return apiRequest(`/blogs/${id}`, 'PUT', blogData, token);
};

export const deleteBlog = async (id, token) => {
  return apiRequest(`/blogs/${id}`, 'DELETE', null, token);
};

export const uploadBlogImage = async (file, token) => {
  const endpoint = `${API_BASE_URL}/blogs/upload`;
  const formData = new FormData();
  formData.append('image', file);

  const headers = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      throw new Error(errorBody.message || 'Failed to upload image');
    }

    return response.json();
  } catch (error) {
    console.error('Blog image upload failed:', error);
    throw error;
  }
};

// Banners (Header Slides)
export const fetchBanners = async () => {
  return apiRequest('/banners', 'GET');
};

export const createBanner = async (bannerData, token) => {
  return apiRequest('/banners', 'POST', bannerData, token);
};

export const updateBanner = async (id, bannerData, token) => {
  return apiRequest(`/banners/${id}`, 'PUT', bannerData, token);
};

export const deleteBanner = async (id, token) => {
  return apiRequest(`/banners/${id}`, 'DELETE', null, token);
};

export const uploadBannerImage = async (file, token) => {
  const endpoint = `${API_BASE_URL}/banners/upload`;
  const formData = new FormData();
  formData.append('image', file);

  const headers = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      throw new Error(errorBody.message || 'Failed to upload banner image');
    }

    return response.json();
  } catch (error) {
    console.error('Banner image upload failed:', error);
    throw error;
  }
};

export const fetchAuthBanners = async () => {
  return apiRequest('/banners/auth', 'GET');
};

export const updateAuthBanner = async (bannerData, token) => {
  return apiRequest('/banners/auth', 'POST', bannerData, token);
};

// Site Settings & Brand Logo
export const fetchSiteSettings = async () => {
  return apiRequest('/settings', 'GET');
};

export const updateSiteSettings = async (settingsData, token) => {
  return apiRequest('/settings', 'POST', settingsData, token);
};

export const uploadSiteLogo = async (file, token) => {
  const endpoint = `${API_BASE_URL}/settings/upload-logo`;
  const formData = new FormData();
  formData.append('logo', file);

  const headers = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      throw new Error(errorBody.message || 'Failed to upload logo image');
    }

    return response.json();
  } catch (error) {
    console.error('Logo upload failed:', error);
    throw error;
  }
};

// Token storage helpers (using localStorage)
export const tokenStorage = {
  get: () => localStorage.getItem('authToken'),
  set: (token) => localStorage.setItem('authToken', token),
  remove: () => localStorage.removeItem('authToken'),
};

/**
 * SuperAdmin User & Admin Management API Functions
 */
export const fetchUsers = async (token) => {
  return apiRequest('/users', 'GET', null, token);
};

export const createUserBySuperAdmin = async (userData, token) => {
  return apiRequest('/users', 'POST', userData, token);
};

export const updateUserBySuperAdmin = async (userId, userData, token) => {
  return apiRequest(`/users/${userId}`, 'PUT', userData, token);
};

export const toggleSuspendUser = async (userId, token) => {
  return apiRequest(`/users/${userId}/suspend`, 'PATCH', null, token);
};

export const deleteUser = async (userId, token) => {
  return apiRequest(`/users/${userId}`, 'DELETE', null, token);
};


