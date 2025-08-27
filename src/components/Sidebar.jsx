"use client"
import { Link, useLocation } from "react-router-dom"
import { useAuth } from "../hooks/useAuth"
import {
  LayoutDashboard,
  Users,
  BookOpen,
  UsersRound,
  GraduationCap,
  CreditCard,
  Calendar,
  FileText,
  CheckSquare,
  MessageSquare,
  Settings,
  BarChart3,
  X,
} from "lucide-react"

const menuItems = [
  {
    path: "/",
    icon: LayoutDashboard,
    label: "Dashboard",
    roles: ["SuperAdmin", "Administrator", "Teacher", "Accountant"],
  },
  { path: "/users", icon: Users, label: "Users", roles: ["SuperAdmin", "Administrator"] },
  { path: "/courses", icon: BookOpen, label: "Courses", roles: ["SuperAdmin", "Administrator", "Teacher"] },
  { path: "/groups", icon: UsersRound, label: "Groups", roles: ["SuperAdmin", "Administrator", "Teacher"] },
  { path: "/students", icon: GraduationCap, label: "Students", roles: ["SuperAdmin", "Administrator", "Teacher"] },
  { path: "/payments", icon: CreditCard, label: "Payments", roles: ["SuperAdmin", "Administrator", "Accountant"] },
  { path: "/attendance", icon: Calendar, label: "Attendance", roles: ["SuperAdmin", "Administrator", "Teacher"] },
  { path: "/exams", icon: FileText, label: "Exams", roles: ["SuperAdmin", "Administrator", "Teacher"] },
  { path: "/tasks", icon: CheckSquare, label: "Tasks", roles: ["SuperAdmin", "Administrator", "Teacher", "Student"] },
  { path: "/messages", icon: MessageSquare, label: "Messages", roles: ["SuperAdmin", "Administrator", "Teacher"] },
  { path: "/reports", icon: BarChart3, label: "Reports", roles: ["SuperAdmin", "Administrator", "Accountant"] },
  { path: "/settings", icon: Settings, label: "Settings", roles: ["SuperAdmin", "Administrator"] },
]

const Sidebar = ({ isOpen, onClose }) => {
  const location = useLocation()
  const { user } = useAuth()

  const filteredMenuItems = menuItems.filter((item) => item.roles.includes(user?.role || "Student"))

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && <div className="fixed inset-0 z-20 bg-black bg-opacity-50 lg:hidden" onClick={onClose} />}

      {/* Sidebar */}
      <div
        className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-white dark:bg-gray-800 shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
      `}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200 dark:border-gray-700">
          <h1 className="text-xl font-bold text-primary-600 dark:text-primary-400">EduMaster</h1>
          <button
            onClick={onClose}
            className="lg:hidden text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <nav className="mt-6 px-3">
          <ul className="space-y-1">
            {filteredMenuItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path

              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    onClick={onClose}
                    className={`
                      flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors
                      ${
                        isActive
                          ? "bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300"
                          : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
                      }
                    `}
                  >
                    <Icon className="h-5 w-5 mr-3" />
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
    </>
  )
}

export default Sidebar
