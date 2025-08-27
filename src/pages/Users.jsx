"use client"

import { useState, useEffect } from "react"
import { Edit, Trash2, Eye, UserPlus } from "lucide-react"
import { useAuth } from "../hooks/useAuth"
import { usePost, usePut, useDelete } from "../hooks/useFetch"
import PageHeader from "../components/common/PageHeader"
import DataTable from "../components/common/DataTable"
import Modal from "../components/ui/Modal"
import Button from "../components/ui/Button"
import Input from "../components/ui/Input"
import Select from "../components/ui/Select"
import Alert from "../components/ui/Alert"
import toast from "react-hot-toast"

const UserForm = ({ user, onSubmit, onCancel, loading }) => {
  const [formData, setFormData] = useState({
    username: user?.username || "",
    email: user?.email || "",
    first_name: user?.first_name || "",
    last_name: user?.last_name || "",
    role: user?.role || "Student",
    is_active: user?.is_active !== undefined ? user.is_active : true,
    password: "",
    confirm_password: "",
  })
  const [errors, setErrors] = useState({})

  const roleOptions = [
    { value: "SuperAdmin", label: "Super Admin" },
    { value: "Administrator", label: "Administrator" },
    { value: "Teacher", label: "Teacher" },
    { value: "Accountant", label: "Accountant" },
    { value: "Student", label: "Student" },
  ]

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }))

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.username.trim()) newErrors.username = "Username is required"
    if (!formData.email.trim()) newErrors.email = "Email is required"
    if (!formData.first_name.trim()) newErrors.first_name = "First name is required"
    if (!formData.last_name.trim()) newErrors.last_name = "Last name is required"
    if (!formData.role) newErrors.role = "Role is required"

    if (!user && !formData.password) newErrors.password = "Password is required"
    if (!user && formData.password !== formData.confirm_password) {
      newErrors.confirm_password = "Passwords do not match"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (validateForm()) {
      const submitData = { ...formData }
      if (user) {
        // Remove password fields if editing and password is empty
        if (!submitData.password) {
          delete submitData.password
          delete submitData.confirm_password
        }
      }
      delete submitData.confirm_password
      onSubmit(submitData)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Username"
          name="username"
          value={formData.username}
          onChange={handleChange}
          error={errors.username}
          required
        />
        <Input
          label="Email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          error={errors.email}
          required
        />
        <Input
          label="First Name"
          name="first_name"
          value={formData.first_name}
          onChange={handleChange}
          error={errors.first_name}
          required
        />
        <Input
          label="Last Name"
          name="last_name"
          value={formData.last_name}
          onChange={handleChange}
          error={errors.last_name}
          required
        />
        <Select
          label="Role"
          name="role"
          value={formData.role}
          onChange={handleChange}
          options={roleOptions}
          error={errors.role}
          required
        />
        <div className="flex items-center space-x-2 mt-6">
          <input
            type="checkbox"
            id="is_active"
            name="is_active"
            checked={formData.is_active}
            onChange={handleChange}
            className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
          />
          <label htmlFor="is_active" className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Active User
          </label>
        </div>
      </div>

      {(!user || formData.password) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <Input
            label={user ? "New Password (leave blank to keep current)" : "Password"}
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
            required={!user}
          />
          <Input
            label="Confirm Password"
            name="confirm_password"
            type="password"
            value={formData.confirm_password}
            onChange={handleChange}
            error={errors.confirm_password}
            required={!user && formData.password}
          />
        </div>
      )}

      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {user ? "Update User" : "Create User"}
        </Button>
      </div>
    </form>
  )
}

const Users = () => {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [modalMode, setModalMode] = useState("create") // 'create', 'edit', 'view'

  const { post, loading: createLoading } = usePost()
  const { put, loading: updateLoading } = usePut()
  const { deleteItem, loading: deleteLoading } = useDelete()

  // Simulate fetching users data
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true)
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000))

        const mockUsers = [
          {
            id: 1,
            username: "admin",
            email: "admin@edumaster.com",
            first_name: "Admin",
            last_name: "User",
            role: "SuperAdmin",
            is_active: true,
            created_at: "2024-01-15T10:30:00Z",
          },
          {
            id: 2,
            username: "john_teacher",
            email: "john@edumaster.com",
            first_name: "John",
            last_name: "Smith",
            role: "Teacher",
            is_active: true,
            created_at: "2024-01-20T14:15:00Z",
          },
          {
            id: 3,
            username: "jane_student",
            email: "jane@student.com",
            first_name: "Jane",
            last_name: "Doe",
            role: "Student",
            is_active: true,
            created_at: "2024-02-01T09:00:00Z",
          },
          {
            id: 4,
            username: "mike_accountant",
            email: "mike@edumaster.com",
            first_name: "Mike",
            last_name: "Johnson",
            role: "Accountant",
            is_active: false,
            created_at: "2024-01-25T16:45:00Z",
          },
        ]

        setUsers(mockUsers)
      } catch (error) {
        toast.error("Failed to fetch users")
      } finally {
        setLoading(false)
      }
    }

    fetchUsers()
  }, [])

  const columns = [
    {
      key: "username",
      label: "Username",
      sortable: true,
    },
    {
      key: "full_name",
      label: "Full Name",
      render: (_, user) => `${user.first_name} ${user.last_name}`,
    },
    {
      key: "email",
      label: "Email",
      sortable: true,
    },
    {
      key: "role",
      label: "Role",
      sortable: true,
      render: (role) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            role === "SuperAdmin"
              ? "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200"
              : role === "Administrator"
                ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                : role === "Teacher"
                  ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                  : role === "Accountant"
                    ? "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200"
                    : "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
          }`}
        >
          {role}
        </span>
      ),
    },
    {
      key: "is_active",
      label: "Status",
      render: (isActive) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            isActive
              ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
              : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
          }`}
        >
          {isActive ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      key: "created_at",
      label: "Created",
      sortable: true,
      render: (date) => new Date(date).toLocaleDateString(),
    },
    {
      key: "actions",
      label: "Actions",
      render: (_, user) => (
        <div className="flex items-center space-x-2">
          <Button size="sm" variant="outline" onClick={() => handleView(user)}>
            <Eye className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleEdit(user)}>
            <Edit className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="danger" onClick={() => handleDelete(user)} disabled={user.id === currentUser?.id}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ]

  const handleAdd = () => {
    setSelectedUser(null)
    setModalMode("create")
    setShowModal(true)
  }

  const handleEdit = (user) => {
    setSelectedUser(user)
    setModalMode("edit")
    setShowModal(true)
  }

  const handleView = (user) => {
    setSelectedUser(user)
    setModalMode("view")
    setShowModal(true)
  }

  const handleDelete = async (user) => {
    if (window.confirm(`Are you sure you want to delete user "${user.username}"?`)) {
      try {
        // await deleteItem(`/accounts/${user.id}`)
        setUsers((prev) => prev.filter((u) => u.id !== user.id))
        toast.success("User deleted successfully")
      } catch (error) {
        toast.error("Failed to delete user")
      }
    }
  }

  const handleSubmit = async (formData) => {
    try {
      if (modalMode === "create") {
        // const newUser = await post('/accounts/', formData)
        const newUser = {
          id: Date.now(),
          ...formData,
          created_at: new Date().toISOString(),
        }
        setUsers((prev) => [newUser, ...prev])
        toast.success("User created successfully")
      } else if (modalMode === "edit") {
        // const updatedUser = await put(`/accounts/${selectedUser.id}`, formData)
        const updatedUser = { ...selectedUser, ...formData }
        setUsers((prev) => prev.map((u) => (u.id === selectedUser.id ? updatedUser : u)))
        toast.success("User updated successfully")
      }
      setShowModal(false)
    } catch (error) {
      toast.error(`Failed to ${modalMode} user`)
    }
  }

  const canManageUsers = currentUser?.role === "SuperAdmin" || currentUser?.role === "Administrator"

  if (!canManageUsers) {
    return (
      <div className="space-y-6">
        <PageHeader title="Users" description="Manage system users and their roles" />
        <Alert type="warning" title="Access Denied" message="You don't have permission to manage users." />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Manage system users and their roles"
        action={
          <Button onClick={handleAdd}>
            <UserPlus className="h-4 w-4 mr-2" />
            Add User
          </Button>
        }
      />

      <DataTable
        data={users}
        columns={columns}
        loading={loading}
        searchPlaceholder="Search users..."
        onAdd={handleAdd}
        addButtonText="Add User"
      />

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={modalMode === "create" ? "Add New User" : modalMode === "edit" ? "Edit User" : "User Details"}
        size="lg"
      >
        {modalMode === "view" ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Username</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">{selectedUser?.username}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">{selectedUser?.email}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                  {selectedUser?.first_name} {selectedUser?.last_name}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Role</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">{selectedUser?.role}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                  {selectedUser?.is_active ? "Active" : "Inactive"}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Created</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                  {selectedUser?.created_at && new Date(selectedUser.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <Button variant="outline" onClick={() => setShowModal(false)}>
                Close
              </Button>
            </div>
          </div>
        ) : (
          <UserForm
            user={selectedUser}
            onSubmit={handleSubmit}
            onCancel={() => setShowModal(false)}
            loading={createLoading || updateLoading}
          />
        )}
      </Modal>
    </div>
  )
}

export default Users
