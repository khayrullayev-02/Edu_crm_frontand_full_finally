"use client"

import { useState, useEffect } from "react"
import { Edit, Trash2, Eye, BookOpen, Users, Clock, Calendar } from "lucide-react"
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

const CourseForm = ({ course, onSubmit, onCancel, loading }) => {
  const [formData, setFormData] = useState({
    name: course?.name || "",
    description: course?.description || "",
    code: course?.code || "",
    duration_weeks: course?.duration_weeks || "",
    price: course?.price || "",
    level: course?.level || "Beginner",
    category: course?.category || "",
    max_students: course?.max_students || "",
    is_active: course?.is_active !== undefined ? course.is_active : true,
  })
  const [errors, setErrors] = useState({})

  const levelOptions = [
    { value: "Beginner", label: "Beginner" },
    { value: "Intermediate", label: "Intermediate" },
    { value: "Advanced", label: "Advanced" },
    { value: "Expert", label: "Expert" },
  ]

  const categoryOptions = [
    { value: "Programming", label: "Programming" },
    { value: "Design", label: "Design" },
    { value: "Business", label: "Business" },
    { value: "Marketing", label: "Marketing" },
    { value: "Language", label: "Language" },
    { value: "Other", label: "Other" },
  ]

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

    if (!formData.name.trim()) newErrors.name = "Course name is required"
    if (!formData.code.trim()) newErrors.code = "Course code is required"
    if (!formData.duration_weeks) newErrors.duration_weeks = "Duration is required"
    if (!formData.price) newErrors.price = "Price is required"
    if (!formData.category) newErrors.category = "Category is required"
    if (!formData.max_students) newErrors.max_students = "Max students is required"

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
          label="Course Name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          error={errors.name}
          required
        />
        <Input
          label="Course Code"
          name="code"
          value={formData.code}
          onChange={handleChange}
          error={errors.code}
          placeholder="e.g., CS101"
          required
        />
        <Select
          label="Category"
          name="category"
          value={formData.category}
          onChange={handleChange}
          options={categoryOptions}
          error={errors.category}
          required
        />
        <Select
          label="Level"
          name="level"
          value={formData.level}
          onChange={handleChange}
          options={levelOptions}
          error={errors.level}
          required
        />
        <Input
          label="Duration (weeks)"
          name="duration_weeks"
          type="number"
          value={formData.duration_weeks}
          onChange={handleChange}
          error={errors.duration_weeks}
          min="1"
          required
        />
        <Input
          label="Price ($)"
          name="price"
          type="number"
          value={formData.price}
          onChange={handleChange}
          error={errors.price}
          min="0"
          step="0.01"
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
            Active Course
          </label>
        </div>
      </div>

      <div className="col-span-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={4}
          className="input-field"
          placeholder="Course description..."
        />
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {course ? "Update Course" : "Create Course"}
        </Button>
      </div>
    </form>
  )
}

const Courses = () => {
  const { user } = useAuth()
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [modalMode, setModalMode] = useState("create")

  const { post, loading: createLoading } = usePost()
  const { put, loading: updateLoading } = usePut()
  const { deleteItem, loading: deleteLoading } = useDelete()

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true)
        await new Promise((resolve) => setTimeout(resolve, 1000))

        const mockCourses = [
          {
            id: 1,
            name: "React Fundamentals",
            code: "REACT101",
            description: "Learn the basics of React.js including components, state, and props.",
            category: "Programming",
            level: "Beginner",
            duration_weeks: 8,
            price: 299.99,
            max_students: 25,
            enrolled_students: 18,
            is_active: true,
            created_at: "2024-01-15T10:30:00Z",
          },
          {
            id: 2,
            name: "Advanced JavaScript",
            code: "JS201",
            description: "Deep dive into advanced JavaScript concepts and ES6+ features.",
            category: "Programming",
            level: "Advanced",
            duration_weeks: 12,
            price: 399.99,
            max_students: 20,
            enrolled_students: 15,
            is_active: true,
            created_at: "2024-01-20T14:15:00Z",
          },
          {
            id: 3,
            name: "UI/UX Design Principles",
            code: "DESIGN101",
            description: "Learn the fundamentals of user interface and user experience design.",
            category: "Design",
            level: "Beginner",
            duration_weeks: 10,
            price: 249.99,
            max_students: 30,
            enrolled_students: 22,
            is_active: true,
            created_at: "2024-02-01T09:00:00Z",
          },
          {
            id: 4,
            name: "Digital Marketing Strategy",
            code: "MKT101",
            description: "Comprehensive course on digital marketing strategies and tools.",
            category: "Marketing",
            level: "Intermediate",
            duration_weeks: 6,
            price: 199.99,
            max_students: 40,
            enrolled_students: 35,
            is_active: false,
            created_at: "2024-01-25T16:45:00Z",
          },
        ]

        setCourses(mockCourses)
      } catch (error) {
        toast.error("Failed to fetch courses")
      } finally {
        setLoading(false)
      }
    }

    fetchCourses()
  }, [])

  const columns = [
    {
      key: "code",
      label: "Code",
      sortable: true,
    },
    {
      key: "name",
      label: "Course Name",
      sortable: true,
    },
    {
      key: "category",
      label: "Category",
      sortable: true,
      render: (category) => (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
          {category}
        </span>
      ),
    },
    {
      key: "level",
      label: "Level",
      sortable: true,
      render: (level) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            level === "Beginner"
              ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
              : level === "Intermediate"
                ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                : level === "Advanced"
                  ? "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200"
                  : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
          }`}
        >
          {level}
        </span>
      ),
    },
    {
      key: "duration_weeks",
      label: "Duration",
      render: (weeks) => `${weeks} weeks`,
    },
    {
      key: "price",
      label: "Price",
      render: (price) => `$${price}`,
    },
    {
      key: "enrollment",
      label: "Enrollment",
      render: (_, course) => `${course.enrolled_students}/${course.max_students}`,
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
      render: (_, course) => (
        <div className="flex items-center space-x-2">
          <Button size="sm" variant="outline" onClick={() => handleView(course)}>
            <Eye className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleEdit(course)}>
            <Edit className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="danger" onClick={() => handleDelete(course)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ]

  const handleAdd = () => {
    setSelectedCourse(null)
    setModalMode("create")
    setShowModal(true)
  }

  const handleEdit = (course) => {
    setSelectedCourse(course)
    setModalMode("edit")
    setShowModal(true)
  }

  const handleView = (course) => {
    setSelectedCourse(course)
    setModalMode("view")
    setShowModal(true)
  }

  const handleDelete = async (course) => {
    if (window.confirm(`Are you sure you want to delete course "${course.name}"?`)) {
      try {
        setCourses((prev) => prev.filter((c) => c.id !== course.id))
        toast.success("Course deleted successfully")
      } catch (error) {
        toast.error("Failed to delete course")
      }
    }
  }

  const handleSubmit = async (formData) => {
    try {
      if (modalMode === "create") {
        const newCourse = {
          id: Date.now(),
          ...formData,
          enrolled_students: 0,
          created_at: new Date().toISOString(),
        }
        setCourses((prev) => [newCourse, ...prev])
        toast.success("Course created successfully")
      } else if (modalMode === "edit") {
        const updatedCourse = { ...selectedCourse, ...formData }
        setCourses((prev) => prev.map((c) => (c.id === selectedCourse.id ? updatedCourse : c)))
        toast.success("Course updated successfully")
      }
      setShowModal(false)
    } catch (error) {
      toast.error(`Failed to ${modalMode} course`)
    }
  }

  const canManageCourses = ["SuperAdmin", "Administrator", "Teacher"].includes(user?.role)

  if (!canManageCourses) {
    return (
      <div className="space-y-6">
        <PageHeader title="Courses" description="Manage courses and subjects" />
        <Alert type="warning" title="Access Denied" message="You don't have permission to manage courses." />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Courses"
        description="Manage courses and subjects"
        action={
          <Button onClick={handleAdd}>
            <BookOpen className="h-4 w-4 mr-2" />
            Add Course
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="card p-4">
          <div className="flex items-center space-x-3">
            <BookOpen className="h-8 w-8 text-blue-500" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Courses</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{courses.length}</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center space-x-3">
            <Users className="h-8 w-8 text-green-500" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Students</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {courses.reduce((sum, course) => sum + course.enrolled_students, 0)}
              </p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center space-x-3">
            <Clock className="h-8 w-8 text-orange-500" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Active Courses</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {courses.filter((course) => course.is_active).length}
              </p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center space-x-3">
            <Calendar className="h-8 w-8 text-purple-500" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Avg Duration</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {Math.round(courses.reduce((sum, course) => sum + course.duration_weeks, 0) / courses.length || 0)}{" "}
                weeks
              </p>
            </div>
          </div>
        </div>
      </div>

      <DataTable
        data={courses}
        columns={columns}
        loading={loading}
        searchPlaceholder="Search courses..."
        onAdd={handleAdd}
        addButtonText="Add Course"
      />

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={modalMode === "create" ? "Add New Course" : modalMode === "edit" ? "Edit Course" : "Course Details"}
        size="lg"
      >
        {modalMode === "view" ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Course Name</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">{selectedCourse?.name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Course Code</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">{selectedCourse?.code}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">{selectedCourse?.category}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Level</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">{selectedCourse?.level}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Duration</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">{selectedCourse?.duration_weeks} weeks</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Price</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">${selectedCourse?.price}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Enrollment</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                  {selectedCourse?.enrolled_students}/{selectedCourse?.max_students} students
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                  {selectedCourse?.is_active ? "Active" : "Inactive"}
                </p>
              </div>
            </div>
            {selectedCourse?.description && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">{selectedCourse.description}</p>
              </div>
            )}
            <div className="flex justify-end">
              <Button variant="outline" onClick={() => setShowModal(false)}>
                Close
              </Button>
            </div>
          </div>
        ) : (
          <CourseForm
            course={selectedCourse}
            onSubmit={handleSubmit}
            onCancel={() => setShowModal(false)}
            loading={createLoading || updateLoading}
          />
        )}
      </Modal>
    </div>
  )
}

export default Courses
