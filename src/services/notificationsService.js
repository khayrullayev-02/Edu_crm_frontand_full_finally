export const notificationsService = {
  getNotifications: async () => {
    // Mock data for demonstration
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockNotifications = [
          {
            id: 1,
            title: "New Message Received",
            message: "You have a new message from John Smith regarding course schedule.",
            type: "message",
            read: false,
            createdAt: new Date().toISOString(),
          },
          {
            id: 2,
            title: "Task Assignment",
            message: "You have been assigned a new task: Update Student Records",
            type: "task",
            read: false,
            createdAt: new Date(Date.now() - 3600000).toISOString(),
          },
          {
            id: 3,
            title: "Payment Received",
            message: "Payment of $500 received from Sarah Johnson for Mathematics 101",
            type: "payment",
            read: true,
            createdAt: new Date(Date.now() - 7200000).toISOString(),
          },
          {
            id: 4,
            title: "System Maintenance",
            message: "Scheduled maintenance will occur this weekend from 2 AM to 6 AM",
            type: "system",
            read: false,
            createdAt: new Date(Date.now() - 86400000).toISOString(),
          },
          {
            id: 5,
            title: "Course Enrollment",
            message: "New student enrolled in Physics 201 course",
            type: "system",
            read: true,
            createdAt: new Date(Date.now() - 172800000).toISOString(),
          },
        ]
        resolve(mockNotifications)
      }, 500)
    })
  },

  markAsRead: async (notificationId) => {
    // Mock API call
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ success: true })
      }, 300)
    })
  },

  markAllAsRead: async () => {
    // Mock API call
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ success: true })
      }, 500)
    })
  },
}
