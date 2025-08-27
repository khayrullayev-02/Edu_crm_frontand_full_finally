"use client"

import { useState, useEffect } from "react"
import { Edit, Trash2, Eye, GraduationCap, UserPlus, Mail, Phone } from "lucide-react"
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

const StudentForm = ({ student, groups, onSubmit, onCancel, loading }) => {
  const [formData, setFormData] = useState({
    first_name: student?.first_name || "",
    last_name: student?.last_name || "",
    email: student?.email || "",
    phone: student?.phone || "",
    date_of_birth: student?.date_of_birth || "",
    address: student?.address || "",
    emergency_contact: student?.emergency_contact || "",
    emergency_phone: student?.emergency_phone || "",
    group_id: student?.group_id || "",
    enrollment_date: student?.enrollment_date || new Date().toISOString().split("T")[0],
    is_active: student?.is_active !== undefined ? student.is_active : true,
  })
  const [errors, setErrors] = useState({})

  const groupOptions = groups.map((group) => ({
    value: group.id,
    label: `${group.name} (${group.course_code})`,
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

    if (!formData.first_name.trim()) newErrors.first_name = "First name is required"
    if (!formData.last_name.trim()) newErrors.last_name = "Last name is required"
    if (!formData.email.trim()) newErrors.email = "Email is required"
    if (!formData.phone.trim()) newErrors.phone = "Phone is required"
    if (!formData.date_of_birth) newErrors.date_of_birth = "Date of birth is required"
    if (!formData.enrollment_date) newErrors.enrollment_date = "Enrollment date is required"

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (formData.email && !emailRegex.test(formData.email)) {
      newErrors.email = "Please enter a valid email address"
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
          label="Phone"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          error={errors.phone}
          required
        />
        <Input
          label="Date of Birth"
          name="date_of_birth"
          type="date"
          value={formData.date_of_birth}
          onChange={handleChange}
          error={errors.date_of_birth}
          required
        />
        <Input
          label="Enrollment Date"
          name="enrollment_date"
          type="date"
          value={formData.enrollment_date}
          onChange={handleChange}
          error={errors.enrollment_date}
          required
        />
        <Select
          label="Group"
          name="group_id"
          value={formData.group_id}
          onChange={handleChange}
          options={groupOptions}
          placeholder="Select a group (optional)"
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
            Active Student
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Emergency Contact"
          name="emergency_contact"
          value={formData.emergency_contact}
          onChange={handleChange}
          placeholder="Emergency contact name"
        />
        <Input
          label="Emergency Phone"
          name="emergency_phone"
          value={formData.emergency_phone}
          onChange={handleChange}
          placeholder="Emergency contact phone"
        />
      </div>

      <div className="col-span-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Address</label>
        <textarea
          name="address"
          value={formData.address}
          onChange={handleChange}
          rows={3}
          className="input-field"
          placeholder="Student address..."
        />
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {student ? "Update Student" : "Create Student"}
        </Button>
      </div>
    </form>
  )
}

const Students = () => {
  const { user } = useAuth()
  const [students, setStudents] = useState([])
  const [groups, setGroups] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [modalMode, setModalMode] = useState("create")

  const { post, loading: createLoading } = usePost()
  const { put, loading: updateLoading } = usePut()
  const { deleteItem, loading: deleteLoading } = useDelete()

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        await new Promise((resolve) => setTimeout(resolve, 1000))

        const mockGroups = [
          { id: 1, name: "React Fundamentals - Morning", course_code: "REACT101" },
          { id: 2, name: "JavaScript Advanced - Evening", course_code: "JS201" },
          { id: 3, name: "Design Principles - Weekend", course_code: "DESIGN101" },
        ]

        const mockStudents = [
          {
            id: 1,
            first_name: "Alice",
            last_name: "Johnson",
            email: "alice.johnson@email.com",
            phone: "+1-555-0101",
            date_of_birth: "1995-03-15",
            address: "123 Main St, City, State 12345",
            emergency_contact: "Bob Johnson",
            emergency_phone: "+1-555-0102",
            group_id: 1,
            group_name: "React Fundamentals - Morning",
            course_code: "REACT101",
            enrollment_date: "2024-02-15",
            is_active: true,
            created_at: "2024-02-15T10:30:00Z",
          },
          {
            id: 2,
            first_name: "David",
            last_name: "Smith",
            email: "david.smith@email.com",
            phone: "+1-555-0201",
            date_of_birth: "1992-07-22",
            address: "456 Oak Ave, City, State 12345",
            emergency_contact: "Sarah Smith",
            emergency_phone: "+1-555-0202",
            group_id: 2,
            group_name: "JavaScript Advanced - Evening",
            course_code: "JS201",
            enrollment_date: "2024-02-20",
            is_active: true,
            created_at: "2024-02-20T14:15:00Z",
          },
          {
            id: 3,
            first_name: "Emma",
            last_name: "Wilson",
            email: "emma.wilson@email.com",
            phone: "+1-555-0301",
            date_of_birth: "1998-11-08",
            address: "789 Pine St, City, State 12345",
            emergency_contact: "Mike Wilson",
            emergency_phone: "+1-555-0302",
            group_id: 3,
            group_name: "Design Principles - Weekend",
            course_code: "DESIGN101",
            enrollment_date: "2024-01-30",
            is_active: false,
            created_at: "2024-01-30T09:00:00Z",
          },
          {
            id: 4,
            first_name: "James",
            last_name: "Brown",
            email: "james.brown@email.com",
            phone: "+1-555-0401",
            date_of_birth: "1990-05-12",
            address: "321 Elm St, City, State 12345",
            emergency_contact: "Lisa Brown",
            emergency_phone: "+1-555-0402",
            group_id: null,
            group_name: null,
            course_code: null,
            enrollment_date: "2024-03-01",
            is_active: true,
            created_at: "2024-03-01T16:45:00Z",
          },
        ]

        setGroups(mockGroups)
        setStudents(mockStudents)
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
      key: "full_name",
      label: "Full Name",
      sortable: true,
      render: (_, student) => (
        <div>
          <p className="font-medium">
            {student.first_name} {student.last_name}
          </p>
          <p className="text-sm text-gray-500">{student.email}</p>
        </div>
      ),
    },
    {
      key: "phone",
      label: "Phone",
      render: (phone) => phone,
    },
    {
      key: "group_name",
      label: "Group",
      render: (_, student) => (
        <div>
          {student.group_name ? (
            <>
              <p className="font-medium text-sm">{student.group_name}</p>
              <p className="text-xs text-gray-500">{student.course_code}</p>
            </>
          ) : (
            <span className="text-gray-400">Not assigned</span>
          )}
        </div>
      ),
    },
    {
      key: "enrollment_date",
      label: "Enrolled",
      sortable: true,
      render: (date) => new Date(date).toLocaleDateString(),
    },
    {
      key: "date_of_birth",
      label: "Age",
      render: (dob) => {
        const age = Math.floor((new Date() - new Date(dob)) / (365.25 * 24 * 60 * 60 * 1000))
        return `${age} years`
      },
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
      render: (_, student) => (
        <div className="flex items-center space-x-2">
          <Button size="sm" variant="outline" onClick={() => handleView(student)}>
            <Eye className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleEdit(student)}>
            <Edit className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="danger" onClick={() => handleDelete(student)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ]

  const handleAdd = () => {
    setSelectedStudent(null)
    setModalMode("create")
    setShowModal(true)
  }

  const handleEdit = (student) => {
    setSelectedStudent(student)
    setModalMode("edit")
    setShowModal(true)
  }

  const handleView = (student) => {
    setSelectedStudent(student)
    setModalMode("view")
    setShowModal(true)
  }

  const handleDelete = async (student) => {
    if (window.confirm(`Are you sure you want to delete student "${student.first_name} ${student.last_name}"?`)) {
      try {
        setStudents((prev) => prev.filter((s) => s.id !== student.id))
        toast.success("Student deleted successfully")
      } catch (error) {
        toast.error("Failed to delete student")
      }
    }
  }

  const handleSubmit = async (formData) => {
    try {
      if (modalMode === "create") {
        const selectedGroup = groups.find((g) => g.id == formData.group_id)
        const newStudent = {
          id: Date.now(),
          ...formData,
          group_name: selectedGroup?.name,
          course_code: selectedGroup?.course_code,
          created_at: new Date().toISOString(),
        }
        setStudents((prev) => [newStudent, ...prev])
        toast.success("Student created successfully")
      } else if (modalMode === "edit") {
        const selectedGroup = groups.find((g) => g.id == formData.group_id)
        const updatedStudent = {
          ...selectedStudent,
          ...formData,
          group_name: selectedGroup?.name,
          course_code: selectedGroup?.course_code,
        }
        setStudents((prev) => prev.map((s) => (s.id === selectedStudent.id ? updatedStudent : s)))
        toast.success("Student updated successfully")
      }
      setShowModal(false)
    } catch (error) {
      toast.error(`Failed to ${modalMode} student`)
    }
  }

  const canManageStudents = ["SuperAdmin", "Administrator", "Teacher"].includes(user?.role)

  if (!canManageStudents) {
    return (
      <div className="space-y-6">
        <PageHeader title="Students" description="Manage student information and records" />
        <Alert type="warning" title="Access Denied" message="You don't have permission to manage students." />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Students"
        description="Manage student information and records"
        action={
          <Button onClick={handleAdd}>
            <UserPlus className="h-4 w-4 mr-2" />
            Add Student
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="card p-4">
          <div className="flex items-center space-x-3">
            <GraduationCap className="h-8 w-8 text-blue-500" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Students</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{students.length}</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center space-x-3">
            <UserPlus className="h-8 w-8 text-green-500" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Active Students</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {students.filter((student) => student.is_active).length}
              </p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center space-x-3">
            <Mail className="h-8 w-8 text-orange-500" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Enrolled</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {students.filter((student) => student.group_id).length}
              </p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center space-x-3">
            <Phone className="h-8 w-8 text-purple-500" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Unassigned</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {students.filter((student) => !student.group_id).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      <DataTable
        data={students}
        columns={columns}
        loading={loading}
        searchPlaceholder="Search students..."
        onAdd={handleAdd}
        addButtonText="Add Student"
      />

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={modalMode === "create" ? "Add New Student" : modalMode === "edit" ? "Edit Student" : "Student Details"}
        size="lg"
      >
        {modalMode === "view" ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                  {selectedStudent?.first_name} {selectedStudent?.last_name}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">{selectedStudent?.email}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Phone</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">{selectedStudent?.phone}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Date of Birth</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                  {selectedStudent?.date_of_birth && new Date(selectedStudent.date_of_birth).toLocaleDateString()}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Group</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                  {selectedStudent?.group_name
                    ? `${selectedStudent.group_name} (${selectedStudent.course_code})`
                    : "Not assigned"}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Enrollment Date</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                  {selectedStudent?.enrollment_date && new Date(selectedStudent.enrollment_date).toLocaleDateString()}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Emergency Contact</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                  {selectedStudent?.emergency_contact || "Not provided"}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Emergency Phone</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                  {selectedStudent?.emergency_phone || "Not provided"}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                  {selectedStudent?.is_active ? "Active" : "Inactive"}
                </p>
              </div>
            </div>
            {selectedStudent?.address && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Address</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">{selectedStudent.address}</p>
              </div>
            )}
            <div className="flex justify-end">
              <Button variant="outline" onClick={() => setShowModal(false)}>
                Close
              </Button>
            </div>
          </div>
        ) : (
          <StudentForm
            student={selectedStudent}
            groups={groups}
            onSubmit={handleSubmit}
            onCancel={() => setShowModal(false)}
            loading={createLoading || updateLoading}
          />
        )}
      </Modal>
    </div>
  )
}

export default Students
