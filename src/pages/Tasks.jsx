"use client"

import { useState } from "react"
import { useAuth } from "../hooks/useAuth"
import { useFetch, usePost, usePut } from "../hooks/useApi"
import { tasksService } from "../services/tasksService"
import PageHeader from "../components/common/PageHeader"
import DataTable from "../components/common/DataTable"
import Button from "../components/ui/Button"
import Input from "../components/ui/Input"
import Select from "../components/ui/Select"
import Modal from "../components/ui/Modal"
import LoadingSpinner from "../components/ui/LoadingSpinner"
import Alert from "../components/ui/Alert"

const Tasks = () => {
  const { user } = useAuth()
  const [showTaskModal, setShowTaskModal] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [activeTab, setActiveTab] = useState("all")
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    assignedTo: "",
    priority: "medium",
    dueDate: "",
    status: "pending",
  })

  const { data: tasks, loading, error, refetch } = useFetch(tasksService.getTasks)
  const { execute: createTask, loading: creating } = usePost(tasksService.createTask)
  const { execute: updateTask, loading: updating } = usePut(tasksService.updateTask)

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingTask) {
        await updateTask(editingTask.id, taskForm)
      } else {
        await createTask(taskForm)
      }
      setShowTaskModal(false)
      resetForm()
      refetch()
    } catch (error) {
      console.error("Failed to save task:", error)
    }
  }

  const resetForm = () => {
    setTaskForm({
      title: "",
      description: "",
      assignedTo: "",
      priority: "medium",
      dueDate: "",
      status: "pending",
    })
    setEditingTask(null)
  }

  const handleEdit = (task) => {
    setEditingTask(task)
    setTaskForm({
      title: task.title,
      description: task.description,
      assignedTo: task.assignedTo,
      priority: task.priority,
      dueDate: task.dueDate?.split("T")[0] || "",
      status: task.status,
    })
    setShowTaskModal(true)
  }

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await updateTask(taskId, { status: newStatus })
      refetch()
    } catch (error) {
      console.error("Failed to update task status:", error)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "text-green-600 bg-green-100 dark:bg-green-900/20"
      case "in-progress":
        return "text-blue-600 bg-blue-100 dark:bg-blue-900/20"
      case "overdue":
        return "text-red-600 bg-red-100 dark:bg-red-900/20"
      default:
        return "text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20"
    }
  }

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

  const filteredTasks =
    tasks?.filter((task) => {
      if (activeTab === "all") return true
      if (activeTab === "my-tasks") return task.assignedTo === user.id
      if (activeTab === "assigned") return task.createdBy === user.id
      return task.status === activeTab
    }) || []

  const tabs = [
    { id: "all", label: "All Tasks", count: tasks?.length || 0 },
    { id: "my-tasks", label: "My Tasks", count: tasks?.filter((t) => t.assignedTo === user.id).length || 0 },
    { id: "assigned", label: "Assigned by Me", count: tasks?.filter((t) => t.createdBy === user.id).length || 0 },
    { id: "pending", label: "Pending", count: tasks?.filter((t) => t.status === "pending").length || 0 },
    { id: "in-progress", label: "In Progress", count: tasks?.filter((t) => t.status === "in-progress").length || 0 },
    { id: "completed", label: "Completed", count: tasks?.filter((t) => t.status === "completed").length || 0 },
  ]

  const columns = [
    {
      key: "title",
      label: "Task",
      render: (task) => (
        <div>
          <p className="font-medium text-gray-900 dark:text-gray-100">{task.title}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{task.description}</p>
        </div>
      ),
    },
    {
      key: "assignedTo",
      label: "Assigned To",
      render: (task) => (
        <div className="flex items-center">
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
            {task.assignedToName?.charAt(0) || "U"}
          </div>
          <span className="ml-2 text-sm text-gray-900 dark:text-gray-100">{task.assignedToName || "Unassigned"}</span>
        </div>
      ),
    },
    {
      key: "priority",
      label: "Priority",
      render: (task) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
          {task.priority}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (task) => (
        <Select
          value={task.status}
          onChange={(e) => handleStatusChange(task.id, e.target.value)}
          options={[
            { value: "pending", label: "Pending" },
            { value: "in-progress", label: "In Progress" },
            { value: "completed", label: "Completed" },
            { value: "overdue", label: "Overdue" },
          ]}
          className="text-sm"
        />
      ),
    },
    {
      key: "dueDate",
      label: "Due Date",
      render: (task) => (
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No due date"}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (task) => (
        <div className="flex space-x-2">
          <Button variant="outline" size="sm" onClick={() => handleEdit(task)}>
            Edit
          </Button>
        </div>
      ),
    },
  ]

  if (loading) return <LoadingSpinner />
  if (error) return <Alert type="error" message="Failed to load tasks" />

  return (
    <div className="space-y-6">
      <PageHeader
        title="Task Management"
        description="Assign and track tasks across your organization"
        action={<Button onClick={() => setShowTaskModal(true)}>Create Task</Button>}
      />

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
              <svg
                className="w-6 h-6 text-blue-600 dark:text-blue-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Tasks</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">{tasks?.length || 0}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg">
              <svg
                className="w-6 h-6 text-yellow-600 dark:text-yellow-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Pending</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                {tasks?.filter((t) => t.status === "pending").length || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
              <svg
                className="w-6 h-6 text-blue-600 dark:text-blue-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">In Progress</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                {tasks?.filter((t) => t.status === "in-progress").length || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
              <svg
                className="w-6 h-6 text-green-600 dark:text-green-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Completed</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                {tasks?.filter((t) => t.status === "completed").length || 0}
              </p>
            </div>
          </div>
        </div>
      </div>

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

      {/* Tasks Table */}
      <DataTable data={filteredTasks} columns={columns} searchable searchPlaceholder="Search tasks..." />

      {/* Task Modal */}
      <Modal
        isOpen={showTaskModal}
        onClose={() => {
          setShowTaskModal(false)
          resetForm()
        }}
        title={editingTask ? "Edit Task" : "Create New Task"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Task Title"
            value={taskForm.title}
            onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
            placeholder="Enter task title"
            required
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Description</label>
            <textarea
              value={taskForm.description}
              onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-gray-100"
              placeholder="Enter task description..."
            />
          </div>

          <Input
            label="Assigned To"
            value={taskForm.assignedTo}
            onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
            placeholder="Enter user ID or email"
            required
          />

          <Select
            label="Priority"
            value={taskForm.priority}
            onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
            options={[
              { value: "low", label: "Low" },
              { value: "medium", label: "Medium" },
              { value: "high", label: "High" },
            ]}
          />

          <Input
            label="Due Date"
            type="date"
            value={taskForm.dueDate}
            onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
          />

          {editingTask && (
            <Select
              label="Status"
              value={taskForm.status}
              onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })}
              options={[
                { value: "pending", label: "Pending" },
                { value: "in-progress", label: "In Progress" },
                { value: "completed", label: "Completed" },
                { value: "overdue", label: "Overdue" },
              ]}
            />
          )}

          <div className="flex justify-end space-x-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowTaskModal(false)
                resetForm()
              }}
            >
              Cancel
            </Button>
            <Button type="submit" loading={creating || updating}>
              {editingTask ? "Update Task" : "Create Task"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default Tasks
