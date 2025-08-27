export const reportsService = {
  getReportData: async (type, dateRange) => {
    // Mock data for demonstration
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockData = {
          students: {
            summary: [
              { label: "Total Students", value: "1,234", change: 5.2 },
              { label: "Active Students", value: "1,156", change: 3.1 },
              { label: "New Enrollments", value: "78", change: 12.5 },
              { label: "Completion Rate", value: "94%", change: 2.3 },
            ],
            columns: ["Name", "Course", "Status", "Progress", "Last Activity"],
            data: [
              {
                name: "John Doe",
                course: "Mathematics 101",
                status: "Active",
                progress: "85%",
                lastActivity: "2024-01-15",
              },
              {
                name: "Jane Smith",
                course: "Physics 201",
                status: "Active",
                progress: "92%",
                lastActivity: "2024-01-14",
              },
              {
                name: "Mike Johnson",
                course: "Chemistry 101",
                status: "Completed",
                progress: "100%",
                lastActivity: "2024-01-13",
              },
            ],
          },
          courses: {
            summary: [
              { label: "Total Courses", value: "45", change: 8.1 },
              { label: "Active Courses", value: "38", change: 5.3 },
              { label: "Avg Enrollment", value: "32", change: -2.1 },
              { label: "Completion Rate", value: "89%", change: 4.2 },
            ],
            columns: ["Course Name", "Instructor", "Enrolled", "Completed", "Rating"],
            data: [
              { courseName: "Mathematics 101", instructor: "Dr. Smith", enrolled: 45, completed: 38, rating: "4.8" },
              { courseName: "Physics 201", instructor: "Prof. Johnson", enrolled: 32, completed: 28, rating: "4.6" },
              { courseName: "Chemistry 101", instructor: "Dr. Brown", enrolled: 28, completed: 25, rating: "4.7" },
            ],
          },
        }

        resolve(mockData[type] || mockData.students)
      }, 800)
    })
  },

  generateReport: async (config) => {
    // Mock report generation
    return new Promise((resolve) => {
      setTimeout(() => {
        // In a real app, this would generate and return a PDF blob
        const mockPdfContent = `Report generated for ${config.type} - ${config.dateRange}`
        resolve(mockPdfContent)
      }, 2000)
    })
  },
}
