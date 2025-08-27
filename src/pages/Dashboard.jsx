"use client"

import { useState, useEffect } from "react"
import { Users, GraduationCap, BookOpen, CreditCard, TrendingUp, Calendar, Bell, Activity } from "lucide-react"
import { useAuth } from "../hooks/useAuth"
import LoadingSpinner from "../components/ui/LoadingSpinner"
import Button from "../components/ui/Button"

const StatCard = ({ title, value, icon: Icon, color, trend, loading = false }) => (
  <div className="card p-6">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
        {loading ? (
          <div className="mt-2">
            <LoadingSpinner size="sm" />
          </div>
        ) : (
          <div className="flex items-center space-x-2">
            <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{value}</p>
            {trend && (
              <div className={`flex items-center text-sm ${trend > 0 ? "text-green-600" : "text-red-600"}`}>
                <TrendingUp className="h-4 w-4 mr-1" />
                {Math.abs(trend)}%
              </div>
            )}
          </div>
        )}
      </div>
      <div className={`p-3 rounded-full ${color}`}>
        <Icon className="h-6 w-6 text-white" />
      </div>
    </div>
  </div>
)

const ActivityItem = ({ type, message, time, icon: Icon }) => (
  <div className="flex items-start space-x-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg">
    <div
      className={`p-2 rounded-full ${
        type === "success"
          ? "bg-green-100 text-green-600"
          : type === "info"
            ? "bg-blue-100 text-blue-600"
            : type === "warning"
              ? "bg-orange-100 text-orange-600"
              : "bg-gray-100 text-gray-600"
      }`}
    >
      <Icon className="h-4 w-4" />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm text-gray-900 dark:text-gray-100">{message}</p>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{time}</p>
    </div>
  </div>
)

const Dashboard = () => {
  const { user } = useAuth()
  const [stats, setStats] = useState({
    totalUsers: { value: 0, trend: 0 },
    totalStudents: { value: 0, trend: 0 },
    totalCourses: { value: 0, trend: 0 },
    totalRevenue: { value: 0, trend: 0 },
  })
  const [loading, setLoading] = useState(true)
  const [activities, setActivities] = useState([])

  // Simulate fetching dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        // Simulate API calls
        await new Promise((resolve) => setTimeout(resolve, 1000))

        setStats({
          totalUsers: { value: 1234, trend: 12 },
          totalStudents: { value: 856, trend: 8 },
          totalCourses: { value: 42, trend: 5 },
          totalRevenue: { value: 12345, trend: 15 },
        })

        setActivities([
          {
            type: "success",
            message: "New student enrolled in React Course",
            time: "2 minutes ago",
            icon: Users,
          },
          {
            type: "info",
            message: "Payment received from John Doe",
            time: "5 minutes ago",
            icon: CreditCard,
          },
          {
            type: "warning",
            message: "New exam scheduled for JavaScript",
            time: "10 minutes ago",
            icon: Calendar,
          },
          {
            type: "info",
            message: 'Course "Advanced Python" updated',
            time: "15 minutes ago",
            icon: BookOpen,
          },
          {
            type: "success",
            message: "Monthly report generated",
            time: "1 hour ago",
            icon: Activity,
          },
        ])
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Welcome back, {user?.first_name || user?.username}!
        </h1>
        <p className="text-gray-600 dark:text-gray-400">Here's what's happening with your education center today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Users"
          value={stats.totalUsers.value.toLocaleString()}
          icon={Users}
          color="bg-blue-500"
          trend={stats.totalUsers.trend}
          loading={loading}
        />
        <StatCard
          title="Students"
          value={stats.totalStudents.value.toLocaleString()}
          icon={GraduationCap}
          color="bg-green-500"
          trend={stats.totalStudents.trend}
          loading={loading}
        />
        <StatCard
          title="Courses"
          value={stats.totalCourses.value.toString()}
          icon={BookOpen}
          color="bg-purple-500"
          trend={stats.totalCourses.trend}
          loading={loading}
        />
        <StatCard
          title="Revenue"
          value={`$${stats.totalRevenue.value.toLocaleString()}`}
          icon={CreditCard}
          color="bg-orange-500"
          trend={stats.totalRevenue.trend}
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Recent Activities</h3>
            <Button variant="outline" size="sm">
              <Bell className="h-4 w-4 mr-2" />
              View All
            </Button>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="animate-pulse flex space-x-3">
                  <div className="rounded-full bg-gray-200 dark:bg-gray-700 h-8 w-8"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-1 max-h-80 overflow-y-auto">
              {activities.map((activity, index) => (
                <ActivityItem key={index} {...activity} />
              ))}
            </div>
          )}
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            {(user?.role === "SuperAdmin" || user?.role === "Administrator") && (
              <>
                <Button className="w-full justify-start bg-transparent" variant="outline">
                  <Users className="h-4 w-4 mr-2" />
                  Add User
                </Button>
                <Button className="w-full justify-start bg-transparent" variant="outline">
                  <GraduationCap className="h-4 w-4 mr-2" />
                  Add Student
                </Button>
              </>
            )}
            {(user?.role === "SuperAdmin" || user?.role === "Administrator" || user?.role === "Teacher") && (
              <>
                <Button className="w-full justify-start bg-transparent" variant="outline">
                  <BookOpen className="h-4 w-4 mr-2" />
                  Create Course
                </Button>
                <Button className="w-full justify-start bg-transparent" variant="outline">
                  <Calendar className="h-4 w-4 mr-2" />
                  Schedule Exam
                </Button>
              </>
            )}
            {(user?.role === "SuperAdmin" || user?.role === "Administrator" || user?.role === "Accountant") && (
              <Button className="w-full justify-start bg-transparent" variant="outline">
                <CreditCard className="h-4 w-4 mr-2" />
                Record Payment
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Upcoming Events</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div>
                <p className="font-medium text-blue-900 dark:text-blue-100">JavaScript Exam</p>
                <p className="text-sm text-blue-600 dark:text-blue-300">Tomorrow, 10:00 AM</p>
              </div>
              <Calendar className="h-5 w-5 text-blue-600" />
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div>
                <p className="font-medium text-green-900 dark:text-green-100">React Workshop</p>
                <p className="text-sm text-green-600 dark:text-green-300">Friday, 2:00 PM</p>
              </div>
              <Calendar className="h-5 w-5 text-green-600" />
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">System Status</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Database</span>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm text-green-600">Online</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">API Server</span>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm text-green-600">Online</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Storage</span>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <span className="text-sm text-yellow-600">85% Used</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
