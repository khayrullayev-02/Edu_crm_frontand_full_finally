export const tasksService = {
  getTasks: async () => {
    // Mock data for demonstration
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockTasks = [
          {
            id: 1,
            title: "Update Student Records",
            description: "Review and update all student records for the new semester",
            assignedTo: "user123",
            assignedToName: "John Doe",
            createdBy: "admin",
            priority: "high",
            status: "pending",
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
            createdAt: new Date().toISOString(),
          },
          {
            id: 2,
            title: "Prepare Course Materials",
            description: "Prepare all course materials for Mathematics 101",
            assignedTo: "teacher456",
            assignedToName: "Sarah Smith",
            createdBy: "admin",
            priority: "medium",
            status: "in-progress",
            dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
            createdAt: new Date(Date.now() - 86400000).toISOString(),
          },
          {
            id: 3,
            title: "Generate Monthly Report",
            description: "Create comprehensive monthly report for administration",
            assignedTo: "staff789",
            assignedToName: "Mike Johnson",
            createdBy: "admin",
            priority: "low",
            status: "completed",
            dueDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
            createdAt: new Date(Date.now() - 172800000).toISOString(),
          },
          {
            id: 4,
            title: "Review Attendance Records",
            description: "Check attendance records for all classes this week",
            assignedTo: "user123",
            assignedToName: "John Doe",
            createdBy: "admin",
            priority: "medium",
            status: "overdue",
            dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            createdAt: new Date(Date.now() - 259200000).toISOString(),
          },
        ]
        resolve(mockTasks)
      }, 500)
    })
  },

  createTask: async (taskData) => {
    // Mock API call
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          id: Date.now(),
          ...taskData,
          createdBy: "current-user",
          createdAt: new Date().toISOString(),
        })
      }, 1000)
    })
  },

  updateTask: async (taskId, updates) => {
    // Mock API call
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ id: taskId, ...updates, updatedAt: new Date().toISOString() })
      }, 800)
    })
  },

  deleteTask: async (taskId) => {
    // Mock API call
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ success: true })
      }, 500)
    })
  },
}
