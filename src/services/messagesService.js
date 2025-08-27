export const messagesService = {
  getMessages: async (type = "inbox") => {
    // Mock data for demonstration
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockMessages = [
          {
            id: 1,
            sender: "John Smith",
            subject: "Welcome to EduMaster CRM",
            message: "Welcome to our educational management system. This is your first message.",
            type: "received",
            priority: "normal",
            read: false,
            createdAt: new Date().toISOString(),
          },
          {
            id: 2,
            sender: "Admin",
            subject: "System Maintenance Notice",
            message: "The system will undergo maintenance this weekend from 2 AM to 6 AM.",
            type: "announcement",
            priority: "high",
            read: false,
            createdAt: new Date(Date.now() - 86400000).toISOString(),
          },
          {
            id: 3,
            sender: "Sarah Johnson",
            subject: "Course Schedule Update",
            message: "Please review the updated course schedule for next semester.",
            type: "received",
            priority: "medium",
            read: true,
            createdAt: new Date(Date.now() - 172800000).toISOString(),
          },
        ]

        const filtered =
          type === "inbox"
            ? mockMessages.filter((m) => m.type === "received" || m.type === "announcement")
            : mockMessages.filter((m) => m.type === type)

        resolve(filtered)
      }, 500)
    })
  },

  sendMessage: async (messageData) => {
    // Mock API call
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ id: Date.now(), ...messageData, createdAt: new Date().toISOString() })
      }, 1000)
    })
  },

  markAsRead: async (messageId) => {
    // Mock API call
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ success: true })
      }, 300)
    })
  },
}
