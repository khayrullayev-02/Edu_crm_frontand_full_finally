"use client"

import { useState } from "react"
import { useFetch, usePut } from "../hooks/useApi"
import { notificationsService } from "../services/notificationsService"
import PageHeader from "../components/common/PageHeader"
import Button from "../components/ui/Button"
import LoadingSpinner from "../components/ui/LoadingSpinner"
import Alert from "../components/ui/Alert"

const Notifications = () => {
  const [activeTab, setActiveTab] = useState("all")
  const { data: notifications, loading, error, refetch } = useFetch(notificationsService.getNotifications)
  const { execute: markAsRead } = usePut(notificationsService.markAsRead)
  const { execute: markAllAsRead } = usePut(notificationsService.markAllAsRead)

  const handleMarkAsRead = async (notificationId) => {
    try {
      await markAsRead(notificationId)
      refetch()
    } catch (error) {
      console.error("Failed to mark as read:", error)
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead()
      refetch()
    } catch (error) {
      console.error("Failed to mark all as read:", error)
    }
  }

  const getNotificationIcon = (type) => {
    switch (type) {
      case "message":
        return "💬"
      case "task":
        return "📋"
      case "payment":
        return "💰"
      case "system":
        return "⚙️"
      default:
        return "🔔"
    }
  }

  const filteredNotifications =
    notifications?.filter((notification) => {
      if (activeTab === "all") return true
      if (activeTab === "unread") return !notification.read
      return notification.type === activeTab
    }) || []

  const tabs = [
    { id: "all", label: "All", count: notifications?.length || 0 },
    { id: "unread", label: "Unread", count: notifications?.filter((n) => !n.read).length || 0 },
    { id: "message", label: "Messages", count: notifications?.filter((n) => n.type === "message").length || 0 },
    { id: "task", label: "Tasks", count: notifications?.filter((n) => n.type === "task").length || 0 },
    { id: "system", label: "System", count: notifications?.filter((n) => n.type === "system").length || 0 },
  ]

  if (loading) return <LoadingSpinner />
  if (error) return <Alert type="error" message="Failed to load notifications" />

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Stay updated with your latest activities"
        action={
          <Button onClick={handleMarkAllAsRead} variant="outline">
            Mark All as Read
          </Button>
        }
      />

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="-mb-px flex space-x-8 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                activeTab === tab.id
                  ? "border-blue-500 text-blue-600 dark:text-blue-400"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
              }`}
            >
              {tab.label}
              <span className="ml-2 bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 py-0.5 px-2 rounded-full text-xs">
                {tab.count}
              </span>
            </button>
          ))}
        </nav>
      </div>

      {/* Notifications List */}
      <div className="space-y-4">
        {filteredNotifications.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔔</div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No notifications</h3>
            <p className="text-gray-500 dark:text-gray-400">You're all caught up!</p>
          </div>
        ) : (
          filteredNotifications.map((notification) => (
            <div
              key={notification.id}
              className={`card p-4 transition-all hover:shadow-md ${
                !notification.read ? "border-l-4 border-l-blue-500 bg-blue-50 dark:bg-blue-900/10" : ""
              }`}
            >
              <div className="flex items-start space-x-4">
                <div className="text-2xl">{getNotificationIcon(notification.type)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <p
                        className={`text-sm font-medium ${!notification.read ? "text-gray-900 dark:text-gray-100" : "text-gray-600 dark:text-gray-400"}`}
                      >
                        {notification.title}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">{notification.message}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-600 mt-2">
                        {new Date(notification.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      {!notification.read && (
                        <Button variant="outline" size="sm" onClick={() => handleMarkAsRead(notification.id)}>
                          Mark as Read
                        </Button>
                      )}
                      <div
                        className="w-2 h-2 bg-blue-500 rounded-full"
                        style={{ opacity: notification.read ? 0 : 1 }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default Notifications
