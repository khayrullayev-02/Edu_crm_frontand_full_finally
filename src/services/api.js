import { api } from "./auth"

// Generic API service functions
export const apiService = {
  // Generic CRUD operations
  async getAll(endpoint) {
    const response = await api.get(endpoint)
    return response.data
  },

  async getById(endpoint, id) {
    const response = await api.get(`${endpoint}/${id}/`)
    return response.data
  },

  async create(endpoint, data) {
    const response = await api.post(endpoint, data)
    return response.data
  },

  async update(endpoint, id, data) {
    const response = await api.put(`${endpoint}/${id}/`, data)
    return response.data
  },

  async delete(endpoint, id) {
    const response = await api.delete(`${endpoint}/${id}/`)
    return response.data
  },

  // Paginated requests
  async getPaginated(endpoint, params = {}) {
    const response = await api.get(endpoint, { params })
    return response.data
  },
}

// Specific service modules
export const userService = {
  getUsers: () => apiService.getAll("/accounts/"),
  getUser: (id) => apiService.getById("/accounts", id),
  createUser: (data) => apiService.create("/accounts/", data),
  updateUser: (id, data) => apiService.update("/accounts", id, data),
  deleteUser: (id) => apiService.delete("/accounts", id),
}

export const courseService = {
  getCourses: () => apiService.getAll("/courses/"),
  getCourse: (id) => apiService.getById("/courses", id),
  createCourse: (data) => apiService.create("/courses/", data),
  updateCourse: (id, data) => apiService.update("/courses", id, data),
  deleteCourse: (id) => apiService.delete("/courses", id),
  getSubjects: () => apiService.getAll("/courses/subjects/"),
}

export const groupService = {
  getGroups: () => apiService.getAll("/groups/"),
  getGroup: (id) => apiService.getById("/groups", id),
  createGroup: (data) => apiService.create("/groups/", data),
  updateGroup: (id, data) => apiService.update("/groups", id, data),
  deleteGroup: (id) => apiService.delete("/groups", id),
  getGroupStudents: () => apiService.getAll("/groups/groupstudents/"),
}

export const studentService = {
  getStudents: () => apiService.getAll("/students/"),
  getStudent: (id) => apiService.getById("/students", id),
  createStudent: (data) => apiService.create("/students/", data),
  updateStudent: (id, data) => apiService.update("/students", id, data),
  deleteStudent: (id) => apiService.delete("/students", id),
}

export const paymentService = {
  getPayments: () => apiService.getAll("/payments/"),
  getPayment: (id) => apiService.getById("/payments", id),
  createPayment: (data) => apiService.create("/payments/", data),
  updatePayment: (id, data) => apiService.update("/payments", id, data),
  deletePayment: (id) => apiService.delete("/payments", id),
  getInvoices: () => apiService.getAll("/payments/invoices/"),
}

export const attendanceService = {
  getAttendance: () => apiService.getAll("/attendance/"),
  createAttendance: (data) => apiService.create("/attendance/", data),
  updateAttendance: (id, data) => apiService.update("/attendance", id, data),
}

export const examService = {
  getExams: () => apiService.getAll("/exams/"),
  getExam: (id) => apiService.getById("/exams", id),
  createExam: (data) => apiService.create("/exams/", data),
  updateExam: (id, data) => apiService.update("/exams", id, data),
  deleteExam: (id) => apiService.delete("/exams", id),
  getExamResults: () => apiService.getAll("/exam-results/"),
}

export const taskService = {
  getTasks: () => apiService.getAll("/tasks/"),
  getTask: (id) => apiService.getById("/tasks", id),
  createTask: (data) => apiService.create("/tasks/", data),
  updateTask: (id, data) => apiService.update("/tasks", id, data),
  deleteTask: (id) => apiService.delete("/tasks", id),
  getSubmissions: () => apiService.getAll("/tasks/submissions/"),
}

export const messagingService = {
  getMessages: () => apiService.getAll("/messaging/"),
  createMessage: (data) => apiService.create("/messaging/", data),
  getNotificationTemplates: () => apiService.getAll("/messaging/notification-templates/"),
}

export const settingsService = {
  getSettings: () => apiService.getAll("/settings/"),
  updateSettings: (data) => apiService.create("/settings/", data),
}
