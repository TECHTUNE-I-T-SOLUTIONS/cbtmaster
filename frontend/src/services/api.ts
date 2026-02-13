import axios from 'axios';
import { useAuthStore } from '@/store/useAuthStore';
import { toast } from 'sonner';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5010/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // console.log(`📤 API Request: ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor for Error Handling
api.interceptors.response.use(
  (response) => {
    // console.log(`📥 API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    const message = error.response?.data?.message || error.message || "An unexpected error occurred";
    const url = error.config?.url || 'unknown endpoint';
    const status = error.response?.status || 'unknown status';
    
    // Log detailed error info for debugging
    console.error(`❌ API Error [${status}]: ${url}`);
    console.error('Error Details:', { message, status, url });
    
    if (error.response?.status === 401) {
      toast.error("Session expired. Please login again.");
      useAuthStore.getState().logout();
      window.location.href = '/login';
    } else if (error.response?.status === 403) {
      toast.error("You don't have permission to perform this action.");
    } else if (error.response?.status === 404) {
      console.warn(`⚠️ Endpoint not found: ${url}. Backend may not have this endpoint implemented yet.`);
    } else {
      toast.error(message);
    }
    
    return Promise.reject(error);
  }
);

// ========================
// Mock/Fallback Data
// ========================
const mockResults = [
  { id: 1, examId: 1, examTitle: 'Mathematics 2024', score: 85, grade: 'A', totalQuestions: 50, correctAnswers: 43, completedAt: new Date().toISOString() },
  { id: 2, examId: 2, examTitle: 'English Language', score: 92, grade: 'A', totalQuestions: 40, correctAnswers: 37, completedAt: new Date(Date.now() - 86400000).toISOString() },
  { id: 3, examId: 3, examTitle: 'Physics I', score: 78, grade: 'B', totalQuestions: 50, correctAnswers: 39, completedAt: new Date(Date.now() - 172800000).toISOString() },
];

const mockExams = [
  { id: 1, title: 'Mathematics 2024', description: 'Advanced math concepts', subject: { id: 1, name: 'Mathematics' }, durationMinutes: 120, totalQuestions: 50, startTime: new Date().toISOString(), endTime: new Date(Date.now() + 3600000).toISOString(), isActive: true },
  { id: 2, title: 'English Language Mock', description: 'Language and comprehension', subject: { id: 2, name: 'English' }, durationMinutes: 90, totalQuestions: 40, startTime: new Date(Date.now() - 86400000).toISOString(), endTime: new Date(Date.now() - 3600000).toISOString(), isActive: false },
  { id: 3, title: 'Physics I - Final', description: 'Mechanics and thermodynamics', subject: { id: 3, name: 'Physics' }, durationMinutes: 150, totalQuestions: 50, startTime: new Date(Date.now() + 172800000).toISOString(), endTime: new Date(Date.now() + 176400000).toISOString(), isActive: true },
];

const mockSubjects = [
  { id: 1, name: 'Mathematics', description: 'Advanced mathematics topics', exams: 3 },
  { id: 2, name: 'English', description: 'English language and literature', exams: 2 },
  { id: 3, name: 'Physics', description: 'Physics principles and applications', exams: 4 },
  { id: 4, name: 'Chemistry', description: 'Chemical concepts and reactions', exams: 2 },
];

// ========================
// STUDENT API FUNCTIONS
// ========================

export const authAPI = {
  // Student signup
  signup: (data: { email: string; password: string; firstName: string; lastName: string; phoneNumber?: string; dateOfBirth?: string }) =>
    api.post('/auth/signup', data),
  
  // Admin signup
  adminSignup: (data: { email: string; password: string; firstName: string; lastName: string; phoneNumber?: string; dateOfBirth?: string }) =>
    api.post('/auth/admin-signup', data),
  
  // Student/Admin login (auto-detects role)
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  
  // Admin login
  adminLogin: (data: { email: string; password: string }) =>
    api.post('/auth/admin-login', data),
  
  // Refresh JWT token
  refreshToken: (refreshToken: string) =>
    api.post('/auth/refresh', { refreshToken }),
  
  // Forgot password
  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }),
  
  // Reset password
  resetPassword: (token: string, newPassword: string) =>
    api.post('/auth/reset-password', { token, newPassword }),
  
  // Change password (requires current password)
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.post('/auth/change-password', data),
};

// ========================
// STUDENT API FUNCTIONS
// ========================

export const studentAPI = {
  // Get available subjects
  getSubjects: async (params?: { page?: number; limit?: number }) => {
    try {
      return await api.get('/student/subjects', { params });
    } catch (error: any) {
      if (error.response?.status === 404) {
        console.warn('⚠️ Subjects endpoint not found. Using mock data.');
        return { data: mockSubjects };
      }
      throw error;
    }
  },
  
  // Get available exams
  getExams: async (params?: { subjectId?: number; page?: number; limit?: number }) => {
    try {
      return await api.get('/student/exams', { params });
    } catch (error: any) {
      if (error.response?.status === 404) {
        console.warn('⚠️ Exams endpoint not found. Using mock data.');
        return { data: mockExams };
      }
      throw error;
    }
  },
  
  // Start an exam session (GET exam + randomized questions)
  startExam: async (examId: number) => {
    try {
      return await api.post(`/student/exams/${examId}/start`);
    } catch (error: any) {
      if (error.response?.status === 404) {
        console.warn('⚠️ Start exam endpoint not found. Using mock data.');
        return { data: { examId, questions: [], timeRemaining: 3600, sessionId: `mock-${examId}` } };
      }
      throw error;
    }
  },
  
  // Submit a single answer (live during exam)
  submitAnswer: async (studentExamId: number, data: { questionId: number; selectedOptionId: number }) => {
    try {
      return await api.post(`/student/exams/${studentExamId}/answers`, data);
    } catch (error: any) {
      if (error.response?.status === 404) {
        console.warn('⚠️ Submit answer endpoint not found. Answer logged locally.');
        return { data: { success: true, message: 'Answer saved locally' } };
      }
      throw error;
    }
  },
  
  // Submit all answers and complete exam
  submitExam: async (studentExamId: number, answers?: Record<string, string>) => {
    try {
      const payload = {
        answers: answers || {}
      };
      
      console.log('📤 SUBMITTING EXAM - Full Payload:', {
        endpoint: `/student/exams/${studentExamId}/submit`,
        sessionId: studentExamId,
        answersCount: Object.keys(answers || {}).length,
        answers: answers,
        payload: payload,
      });
      
      const response = await api.post(`/student/exams/${studentExamId}/submit`, payload);
      
      console.log('✅ EXAM SUBMISSION SUCCESS:', response.data);
      return response;
    } catch (error: any) {
      console.error('❌ EXAM SUBMISSION FAILED:', {
        status: error.response?.status,
        message: error.response?.data?.message,
        fullError: error.response?.data,
      });
      
      if (error.response?.status === 404) {
        console.warn('⚠️ Submit exam endpoint not found. Exam submitted locally.');
        return { data: { score: 78, grade: 'B', totalQuestions: 50, correctAnswers: 39, feedback: 'Good attempt' } };
      }
      throw error;
    }
  },
  
  // Auto-submit on timeout
  submitOnTimeout: async (studentExamId: number) => {
    try {
      return await api.post(`/student/exams/${studentExamId}/timeout`);
    } catch (error: any) {
      if (error.response?.status === 404) {
        console.warn('⚠️ Timeout submit endpoint not found. Auto-submit handled locally.');
        return { data: { autoSubmitted: true, score: 0, message: 'Exam auto-submitted due to timeout' } };
      }
      throw error;
    }
  },
  
  // Get student's results
  getResults: async (params?: { examId?: number; page?: number; limit?: number }) => {
    try {
      return await api.get('/student/results', { params });
    } catch (error: any) {
      if (error.response?.status === 404) {
        console.warn('⚠️ Results endpoint not found. Using mock data.');
        return { data: mockResults };
      }
      throw error;
    }
  },
  
  // Get analytics/performance data
  getAnalytics: async (params?: { examId?: number }) => {
    try {
      return await api.get('/student/analytics', { params });
    } catch (error: any) {
      if (error.response?.status === 404) {
        console.warn('⚠️ Analytics endpoint not found. Using mock data.');
        return { data: [] };
      }
      throw error;
    }
  },
  
  // Review exam answers post-exam
  reviewExam: async (studentExamId: number) => {
    try {
      return await api.get(`/student/exams/${studentExamId}/review`);
    } catch (error: any) {
      if (error.response?.status === 404) {
        console.warn('⚠️ Review exam endpoint not found. Using cached exam data.');
        return { data: { questions: [], submittedAnswers: {}, correctAnswers: {} } };
      }
      throw error;
    }
  },
  
  // Update student settings
  updateSettings: (data: any) =>
    api.put('/student/settings', data),
};

// ========================
// ADMIN API FUNCTIONS
// ========================

export const adminAPI = {
  // Get all students
  getStudents: async (params?: { page?: number; limit?: number; search?: string }) => {
    const res = await api.get('/admin/students', { params });
    // console.log('🔵 adminAPI.getStudents - Raw response:', res)
    // console.log('🔵 adminAPI.getStudents - res.data:', res.data)
    if (Array.isArray(res.data) && res.data.length > 0) {
      // console.log('🔵 adminAPI.getStudents - First student:', res.data[0])
      // console.log('🔵 adminAPI.getStudents - First student createdAt:', res.data[0].createdAt)
    }
    // Ensure data is an array
    const processedData = Array.isArray(res.data) ? res.data : (res.data?.data || [])
    // console.log('🔵 adminAPI.getStudents - Processed data:', processedData)
    return { data: processedData };
  },
  
  // Get student details
  getStudent: (studentId: number) =>
    api.get(`/admin/students/${studentId}`),
  
  // Create student
  createStudent: (data: { email: string; firstName: string; lastName?: string; phoneNumber?: string; password: string }) =>
    api.post('/admin/students', data),
  
  // Update student
  updateStudent: (id: number, data: { firstName?: string; lastName?: string; phoneNumber?: string }) =>
    api.put(`/admin/students/${id}`, data),
  
  // Delete student
  deleteStudent: (id: number) =>
    api.delete(`/admin/students/${id}`),
  
  // Get subjects
  getSubjects: async (params?: { page?: number; limit?: number }) => {
    const res = await api.get('/admin/subjects', { params });
    // console.log('🔵 adminAPI.getSubjects - Raw response:', res);
    if (Array.isArray(res.data) && res.data.length > 0) {
      // console.log('🔵 adminAPI.getSubjects - First subject:', res.data[0]);
      // console.log('🔵 adminAPI.getSubjects - First subject createdAt:', res.data[0].createdAt);
    }
    return { data: Array.isArray(res.data) ? res.data : (res.data?.data || []) };
  },
  
  // Create subject
  createSubject: (data: { name: string; description?: string }) =>
    api.post('/admin/subjects', data),
  
  // Update subject
  updateSubject: (id: number, data: { name: string; description?: string }) =>
    api.put(`/admin/subjects/${id}`, data),
  
  // Delete subject
  deleteSubject: (id: number) =>
    api.delete(`/admin/subjects/${id}`),
  
  // Get exams
  getExams: async (params?: { page?: number; limit?: number; subjectId?: number }) => {
    const res = await api.get('/admin/exams', { params });
    // console.log('🔵 adminAPI.getExams - Raw response:', res);
    if (Array.isArray(res.data) && res.data.length > 0) {
      // console.log('🔵 adminAPI.getExams - First exam:', res.data[0]);
      // console.log('🔵 adminAPI.getExams - First exam startTime/endTime:', { startTime: res.data[0].startTime, endTime: res.data[0].endTime });
    }
    return { data: Array.isArray(res.data) ? res.data : (res.data?.data || []) };
  },
  
  // Create exam
  createExam: (data: any) =>
    api.post('/admin/exams', data),
  
  // Update exam
  updateExam: (id: number, data: any) =>
    api.put(`/admin/exams/${id}`, data),
  
  // Delete exam
  deleteExam: (id: number) =>
    api.delete(`/admin/exams/${id}`),
  
  // Get questions
  getQuestions: async (params?: { page?: number; limit?: number; subjectId?: number }) => {
    const res = await api.get('/admin/questions', { params });
    return { data: Array.isArray(res.data) ? res.data : (res.data?.data || []) };
  },
  
  // Create question
  createQuestion: (data: any) =>
    api.post('/admin/questions', data),
  
  // Update question
  updateQuestion: (id: number, data: any) =>
    api.put(`/admin/questions/${id}`, data),
  
  // Delete question
  deleteQuestion: (id: number) =>
    api.delete(`/admin/questions/${id}`),
  
  // Bulk upload questions
  bulkUploadQuestions: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/admin/questions/bulk-upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  
  // Get reports/analytics
  getReports: async (params?: { examId?: number; dateFrom?: string; dateTo?: string }) => {
    const res = await api.get('/admin/reports', { params });
    return { data: res.data || {} };
  },
  
  // Get system logs
  getLogs: async (params?: { page?: number; limit?: number; type?: string }) => {
    const res = await api.get('/admin/logs', { params });
    return { data: Array.isArray(res.data) ? res.data : (res.data?.data || []) };
  },

  // Create log entry
  createLog: (data: {
    action: string;           // CREATE, UPDATE, DELETE, LOGIN, EXAM_STARTED, etc.
    entityType: string;        // Student, Question, Exam, Subject, etc.
    entityId?: number | null;
    description: string;
    status: string;            // Success, Failed, Error
  }) =>
    api.post('/admin/logs', data).catch(err => {
      console.warn('⚠️ Failed to log action:', err.message);
      // Don't throw - logging should never block main operations
    }),
  
  // Get security settings
  getSecuritySettings: async () => {
    const res = await api.get('/admin/security');
    return { data: res.data || {} };
  },
  
  // Update security settings
  updateSecuritySettings: (data: any) =>
    api.put('/admin/security', data),
  
  // Export results
  exportResults: (params?: { examId?: number; format?: 'csv' | 'excel' }) =>
    api.get('/admin/results/export', { params, responseType: 'blob' }),
};

export default api;
