"use client"

import { useState } from "react"
import { useAuth } from "../hooks/useAuth"
import { useFetch, usePost } from "../hooks/useApi"
import { messagesService } from "../services/messagesService"
import PageHeader from "../components/common/PageHeader"
import Button from "../components/ui/Button"
import Input from "../components/ui/Input"
import Select from "../components/ui/Select"
import Modal from "../components/ui/Modal"
import LoadingSpinner from "../components/ui/LoadingSpinner"
import Alert from "../components/ui/Alert"

const Messages = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState("inbox")
  const [selectedMessage, setSelectedMessage] = useState(null)
  const [showComposeModal, setShowComposeModal] = useState(false)
  const [composeForm, setComposeForm] = useState({
    recipient: "",
    subject: "",
    message: "",
    priority: "normal",
  })

  const {
    data: messages,
    loading,
    error,
    refetch,
  } = useFetch(() => messagesService.getMessages(activeTab), [activeTab])

  const { execute: sendMessage, loading: sending } = usePost(messagesService.sendMessage)

  const handleSendMessage = async (e) => {
    e.preventDefault()
    try {
      await sendMessage(composeForm)
      setShowComposeModal(false)
      setComposeForm({ recipient: "", subject: "", message: "", priority: "normal" })
      refetch()
    } catch (error) {
      console.error("Failed to send message:", error)
    }
  }

  const handleMarkAsRead = async (messageId) => {
    try {
      await messagesService.markAsRead(messageId)
      refetch()
    } catch (error) {
      console.error("Failed to mark as read:", error)
    }
  }

  const tabs = [
    { id: "inbox", label: "Inbox", count: messages?.filter((m) => m.type === "received" && !m.read).length || 0 },
    { id: "sent", label: "Sent", count: 0 },
    {
      id: "announcements",
      label: "Announcements",
      count: messages?.filter((m) => m.type === "announcement" && !m.read).length || 0,
    },
  ]

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high":
        return "text-red-600 bg-red-100 dark:bg-red-900/20"
      case "medium":
        return "text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20"
      default:
        return "text-green-600 bg-green-100 dark:bg-green-900/20"
    }
  }

  if (loading) return <LoadingSpinner />
  if (error) return <Alert type="error" message="Failed to load messages" />

  return (
    <div className="space-y-6">
      <PageHeader
        title="Messages"
        description="Internal communication and announcements"
        action={<Button onClick={() => setShowComposeModal(true)}>Compose Message</Button>}
      />

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? "border-blue-500 text-blue-600 dark:text-blue-400"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
              }`}
            >
              {tab.label}
              {tab.count > 0 && (
                <span className="ml-2 bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400 py-0.5 px-2 rounded-full text-xs">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Messages List */}
        <div className="lg:col-span-1 space-y-2">
          {messages?.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">No messages found</div>
          ) : (
            messages?.map((message) => (
              <div
                key={message.id}
                onClick={() => setSelectedMessage(message)}
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                  selectedMessage?.id === message.id
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                    : "border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                } ${!message.read ? "font-semibold" : ""}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{message.sender}</p>
                      <span className={`px-2 py-1 rounded-full text-xs ${getPriorityColor(message.priority)}`}>
                        {message.priority}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 truncate mt-1">{message.subject}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                      {new Date(message.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  {!message.read && <div className="w-2 h-2 bg-blue-500 rounded-full"></div>}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Message Content */}
        <div className="lg:col-span-2">
          {selectedMessage ? (
            <div className="card p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{selectedMessage.subject}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    From: {selectedMessage.sender} • {new Date(selectedMessage.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex space-x-2">
                  {!selectedMessage.read && (
                    <Button variant="outline" size="sm" onClick={() => handleMarkAsRead(selectedMessage.id)}>
                      Mark as Read
                    </Button>
                  )}
                  <Button variant="outline" size="sm">
                    Reply
                  </Button>
                </div>
              </div>
              <div className="prose dark:prose-invert max-w-none">
                <p className="whitespace-pre-wrap">{selectedMessage.message}</p>
              </div>
            </div>
          ) : (
            <div className="card p-6 text-center text-gray-500 dark:text-gray-400">Select a message to read</div>
          )}
        </div>
      </div>

      {/* Compose Modal */}
      <Modal isOpen={showComposeModal} onClose={() => setShowComposeModal(false)} title="Compose Message">
        <form onSubmit={handleSendMessage} className="space-y-4">
          <Input
            label="Recipient"
            value={composeForm.recipient}
            onChange={(e) => setComposeForm({ ...composeForm, recipient: e.target.value })}
            placeholder="Enter recipient email or username"
            required
          />
          <Input
            label="Subject"
            value={composeForm.subject}
            onChange={(e) => setComposeForm({ ...composeForm, subject: e.target.value })}
            placeholder="Enter message subject"
            required
          />
          <Select
            label="Priority"
            value={composeForm.priority}
            onChange={(e) => setComposeForm({ ...composeForm, priority: e.target.value })}
            options={[
              { value: "low", label: "Low" },
              { value: "normal", label: "Normal" },
              { value: "medium", label: "Medium" },
              { value: "high", label: "High" },
            ]}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Message</label>
            <textarea
              value={composeForm.message}
              onChange={(e) => setComposeForm({ ...composeForm, message: e.target.value })}
              rows={6}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-gray-100"
              placeholder="Enter your message..."
              required
            />
          </div>
          <div className="flex justify-end space-x-3">
            <Button type="button" variant="outline" onClick={() => setShowComposeModal(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={sending}>
              Send Message
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default Messages
