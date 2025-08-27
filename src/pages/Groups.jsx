"use client"

import { useState, useEffect } from "react"
import { Edit, Trash2, Eye, Users, UserPlus, BookOpen, Calendar } from "lucide-react"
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

const GroupForm = ({ group, courses, onSubmit, onCancel, loading }) => {
  const [formData, setFormData] = useState({
    name: group?.name || "",
    description: group?.description || "",
    course_id: group?.course_id || "",
    max_students: group?.max_students || "",
    start_date: group?.start_date || "",
    end_date: group?.end_date || "",
    schedule: group?.schedule || "",
    is_active: group?.is_active !== undefined ? group.is_active : true,
  })
  const [errors, setErrors] = useState({})

  const courseOptions = courses.map((course) => ({
    value: course.id,
    label: `${course.code} - ${course.name}`,
  }))

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }))

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.name.trim()) newErrors.name = "Group name is required"
    if (!formData.course_id) newErrors.course_id = "Course is required"
    if (!formData.max_students) newErrors.max_students = "Max students is required"
    if (!formData.start_date) newErrors.start_date = "Start date is required"
    if (!formData.end_date) newErrors.end_date = "End date is required"

    if (formData.start_date && formData.end_date && new Date(formData.start_date) >= new Date(formData.end_date)) {
      newErrors.end_date = "End date must be after start date"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (validateForm()) {
      onSubmit(formData)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Group Name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          error={errors.name}
          required
        />
        <Select
          label="Course"
          name="course_id"
          value={formData.course_id}
          onChange={handleChange}
          options={courseOptions}
          error={errors.course_id}
          required
        />
        <Input
          label="Max Students"
          name="max_students"
          type="number"
          value={formData.max_students}
          onChange={handleChange}
          error={errors.max_students}
          min="1"
          required
        />
        <Input
          label="Schedule"
          name="schedule"
          value={formData.schedule}
          onChange={handleChange}
          placeholder="e.g., Mon/Wed/Fri 10:00-12:00"
        />
        <Input
          label="Start Date"
          name="start_date"
          type="date"
          value={formData.start_date}
          onChange={handleChange}
          error={errors.start_date}
          required
        />
        <Input
          label="End Date"
          name="end_date"
          type="date"
          value={formData.end_date}
          onChange={handleChange}
          error={errors.end_date}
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
            Active Group
          </label>
        </div>
      </div>

      <div className="col-span-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={3}
          className="input-field"
          placeholder="Group description..."
        />
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {group ? "Update Group" : "Create Group"}
        </Button>
      </div>
    </form>
  )
}

const Groups = () => {
  const { user } = useAuth()
  const [groups, setGroups] = useState([])
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [selectedGroup, setSelectedGroup] = useState(null)
  const [modalMode, setModalMode] = useState("create")

  const { post, loading: createLoading } = usePost()
  const { put, loading: updateLoading } = usePut()
  const { deleteItem, loading: deleteLoading } = useDelete()

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        await new Promise((resolve) => setTimeout(resolve, 1000))

        const mockCourses = [
          { id: 1, name: "React Fundamentals", code: "REACT101" },
          { id: 2, name: "Advanced JavaScript", code: "JS201" },
          { id: 3, name: "UI/UX Design Principles", code: "DESIGN101" },
        ]

        const mockGroups = [
          {
            id: 1,
            name: "React Fundamentals - Morning",
            course_id: 1,
            course_name: "React Fundamentals",
            course_code: "REACT101",
            description: "Morning batch for React fundamentals course",
            max_students: 20,
            enrolled_students: 15,
            start_date: "2024-03-01",
            end_date: "2024-04-26",
            schedule: "Mon/Wed/Fri 09:00-11:00",
            is_active: true,
            created_at: "2024-02-15T10:30:00Z",
          },
          {
            id: 2,
            name: "JavaScript Advanced - Evening",
            course_id: 2,
            course_name: "Advanced JavaScript",
            course_code: "JS201",
            description: "Evening batch for advanced JavaScript",
            max_students: 15,
            enrolled_students: 12,
            start_date: "2024-03-15",
            end_date: "2024-06-07",
            schedule: "Tue/Thu 18:00-20:00",
            is_active: true,
            created_at: "2024-02-20T14:15:00Z",
          },
          {
            id: 3,
            name: "Design Principles - Weekend",
            course_id: 3,
            course_name: "UI/UX Design Principles",
            course_code: "DESIGN101",
            description: "Weekend batch for design principles",
            max_students: 25,
            enrolled_students: 20,
            start_date: "2024-02-10",
            end_date: "2024-04-20",
            schedule: "Sat/Sun 10:00-14:00",
            is_active: false,
            created_at: "2024-02-01T09:00:00Z",
          },
        ]

        setCourses(mockCourses)
        setGroups(mockGroups)
      } catch (error) {
        toast.error("Failed to fetch data")
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const columns = [
    {
      key: "name",
      label: "Group Name",
      sortable: true,
    },
    {
      key: "course_code",
      label: "Course",
      sortable: true,
      render: (_, group) => (
        <div>
          <p className="font-medium">{group.course_code}</p>
          <p className="text-sm text-gray-500">{group.course_name}</p>
        </div>
      ),
    },
    {
      key: "schedule",
      label: "Schedule",
      render: (schedule) => schedule || "Not set",
    },
    {
      key: "enrollment",
      label: "Enrollment",
      render: (_, group) => (
        <div className="flex items-center space-x-2">
          <span>
            {group.enrolled_students}/{group.max_students}
          </span>
          <div className="w-16 bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full"
              style={{ width: `${(group.enrolled_students / group.max_students) * 100}%` }}
            ></div>
          </div>
        </div>
      ),
    },
    {
      key: "start_date",
      label: "Start Date",
      sortable: true,
      render: (date) => new Date(date).toLocaleDateString(),
    },
    {
      key: "end_date",
      label: "End Date",
      sortable: true,
      render: (date) => new Date(date).toLocaleDateString(),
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
      key: "actions",
      label: "Actions",
      render: (_, group) => (
        <div className="flex items-center space-x-2">
          <Button size="sm" variant="outline" onClick={() => handleView(group)}>
            <Eye className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleEdit(group)}>
            <Edit className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="danger" onClick={() => handleDelete(group)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ]

  const handleAdd = () => {
    setSelectedGroup(null)
    setModalMode("create")
    setShowModal(true)
  }

  const handleEdit = (group) => {
    setSelectedGroup(group)
    setModalMode("edit")
    setShowModal(true)
  }

  const handleView = (group) => {
    setSelectedGroup(group)
    setModalMode("view")
    setShowModal(true)
  }

  const handleDelete = async (group) => {
    if (window.confirm(`Are you sure you want to delete group "${group.name}"?`)) {
      try {
        setGroups((prev) => prev.filter((g) => g.id !== group.id))
        toast.success("Group deleted successfully")
      } catch (error) {
        toast.error("Failed to delete group")
      }
    }
  }

  const handleSubmit = async (formData) => {
    try {
      if (modalMode === "create") {
        const selectedCourse = courses.find((c) => c.id == formData.course_id)
        const newGroup = {
          id: Date.now(),
          ...formData,
          course_name: selectedCourse?.name,
          course_code: selectedCourse?.code,
          enrolled_students: 0,
          created_at: new Date().toISOString(),
        }
        setGroups((prev) => [newGroup, ...prev])
        toast.success("Group created successfully")
      } else if (modalMode === "edit") {
        const selectedCourse = courses.find((c) => c.id == formData.course_id)
        const updatedGroup = {
          ...selectedGroup,
          ...formData,
          course_name: selectedCourse?.name,
          course_code: selectedCourse?.code,
        }
        setGroups((prev) => prev.map((g) => (g.id === selectedGroup.id ? updatedGroup : g)))
        toast.success("Group updated successfully")
      }
      setShowModal(false)
    } catch (error) {
      toast.error(`Failed to ${modalMode} group`)
    }
  }

  const canManageGroups = ["SuperAdmin", "Administrator", "Teacher"].includes(user?.role)

  if (!canManageGroups) {
    return (
      <div className="space-y-6">
        <PageHeader title="Groups" description="Manage student groups and enrollments" />
        <Alert type="warning" title="Access Denied" message="You don't have permission to manage groups." />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Groups"
        description="Manage student groups and enrollments"
        action={
          <Button onClick={handleAdd}>
            <Users className="h-4 w-4 mr-2" />
            Add Group
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="card p-4">
          <div className="flex items-center space-x-3">
            <Users className="h-8 w-8 text-blue-500" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Groups</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{groups.length}</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center space-x-3">
            <UserPlus className="h-8 w-8 text-green-500" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Students</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {groups.reduce((sum, group) => sum + group.enrolled_students, 0)}
              </p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center space-x-3">
            <BookOpen className="h-8 w-8 text-orange-500" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Active Groups</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {groups.filter((group) => group.is_active).length}
              </p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center space-x-3">
            <Calendar className="h-8 w-8 text-purple-500" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Avg Capacity</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {Math.round(
                  groups.reduce((sum, group) => sum + (group.enrolled_students / group.max_students) * 100, 0) /
                    groups.length || 0,
                )}
                %
              </p>
            </div>
          </div>
        </div>
      </div>

      <DataTable
        data={groups}
        columns={columns}
        loading={loading}
        searchPlaceholder="Search groups..."
        onAdd={handleAdd}
        addButtonText="Add Group"
      />

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={modalMode === "create" ? "Add New Group" : modalMode === "edit" ? "Edit Group" : "Group Details"}
        size="lg"
      >
        {modalMode === "view" ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Group Name</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">{selectedGroup?.name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Course</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                  {selectedGroup?.course_code} - {selectedGroup?.course_name}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Schedule</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">{selectedGroup?.schedule || "Not set"}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Enrollment</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                  {selectedGroup?.enrolled_students}/{selectedGroup?.max_students} students
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Start Date</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                  {selectedGroup?.start_date && new Date(selectedGroup.start_date).toLocaleDateString()}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">End Date</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                  {selectedGroup?.end_date && new Date(selectedGroup.end_date).toLocaleDateString()}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                  {selectedGroup?.is_active ? "Active" : "Inactive"}
                </p>
              </div>
            </div>
            {selectedGroup?.description && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">{selectedGroup.description}</p>
              </div>
            )}
            <div className="flex justify-end">
              <Button variant="outline" onClick={() => setShowModal(false)}>
                Close
              </Button>
            </div>
          </div>
        ) : (
          <GroupForm
            group={selectedGroup}
            courses={courses}
            onSubmit={handleSubmit}
            onCancel={() => setShowModal(false)}
            loading={createLoading || updateLoading}
          />
        )}
      </Modal>
    </div>
  )
}

export default Groups
