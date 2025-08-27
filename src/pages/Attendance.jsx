"use client"

import { useState, useEffect } from "react"
import { Calendar, Users, CheckCircle, XCircle, Clock, UserCheck, Download } from "lucide-react"
import { useAuth } from "../hooks/useAuth"
import { usePost, usePut } from "../hooks/useFetch"
import PageHeader from "../components/common/PageHeader"
import DataTable from "../components/common/DataTable"
import Modal from "../components/ui/Modal"
import Button from "../components/ui/Button"
import Input from "../components/ui/Input"
import Select from "../components/ui/Select"
import Alert from "../components/ui/Alert"
import toast from "react-hot-toast"

const AttendanceForm = ({ attendance, groups, students, onSubmit, onCancel, loading }) => {
  const [formData, setFormData] = useState({
    group_id: attendance?.group_id || "",
    date: attendance?.date || new Date().toISOString().split("T")[0],
    session_type: attendance?.session_type || "Regular Class",
    notes: attendance?.notes || "",
  })
  const [attendanceRecords, setAttendanceRecords] = useState(attendance?.records || [])
  const [errors, setErrors] = useState({})

  const sessionTypeOptions = [
    { value: "Regular Class", label: "Regular Class" },
    { value: "Lab Session", label: "Lab Session" },
    { value: "Exam", label: "Exam" },
    { value: "Workshop", label: "Workshop" },
    { value: "Review Session", label: "Review Session" },
  ]

  const groupOptions = groups.map((group) => ({
    value: group.id,
    label: `${group.name} (${group.course_code})`,
  }))

  useEffect(() => {
    if (formData.group_id && !attendance) {
      // Get students for selected group
      const groupStudents = students.filter((student) => student.group_id == formData.group_id)
      setAttendanceRecords(
        groupStudents.map((student) => ({
          student_id: student.id,
          student_name: `${student.first_name} ${student.last_name}`,
          status: "Present",
          notes: "",
        })),
      )
    }
  }, [formData.group_id, students, attendance])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }))
    }
  }

  const handleAttendanceChange = (studentId, field, value) => {
    setAttendanceRecords((prev) =>
      prev.map((record) => (record.student_id === studentId ? { ...record, [field]: value } : record)),
    )
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.group_id) newErrors.group_id = "Group is required"
    if (!formData.date) newErrors.date = "Date is required"
    if (!formData.session_type) newErrors.session_type = "Session type is required"

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (validateForm()) {
      onSubmit({
        ...formData,
        records: attendanceRecords,
      })
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Select
          label="Group"
          name="group_id"
          value={formData.group_id}
          onChange={handleChange}
          options={groupOptions}
          error={errors.group_id}
          required
        />
        <Input
          label="Date"
          name="date"
          type="date"
          value={formData.date}
          onChange={handleChange}
          error={errors.date}
          required
        />
        <Select
          label="Session Type"
          name="session_type"
          value={formData.session_type}
          onChange={handleChange}
          options={sessionTypeOptions}
          error={errors.session_type}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Session Notes</label>
        <textarea
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          rows={2}
          className="input-field"
          placeholder="Session notes or comments..."
        />
      </div>

      {attendanceRecords.length > 0 && (
        <div>
          <h4 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Student Attendance</h4>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {attendanceRecords.map((record) => (
              <div
                key={record.student_id}
                className="flex items-center space-x-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
              >
                <div className="flex-1">
                  <p className="font-medium text-gray-900 dark:text-gray-100">{record.student_name}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <select
                    value={record.status}
                    onChange={(e) => handleAttendanceChange(record.student_id, "status", e.target.value)}
                    className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-sm"
                  >
                    <option value="Present">Present</option>
                    <option value="Absent">Absent</option>
                    <option value="Late">Late</option>
                    <option value="Excused">Excused</option>
                  </select>
                  <input
                    type="text"
                    value={record.notes}
                    onChange={(e) => handleAttendanceChange(record.student_id, "notes", e.target.value)}
                    placeholder="Notes"
                    className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-sm w-32"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {attendance ? "Update Attendance" : "Save Attendance"}
        </Button>
      </div>
    </form>
  )
}

const Attendance = () => {
  const { user } = useAuth()
  const [attendanceData, setAttendanceData] = useState([])
  const [groups, setGroups] = useState([])
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [selectedAttendance, setSelectedAttendance] = useState(null)
  const [modalMode, setModalMode] = useState("create")
  const [filters, setFilters] = useState({
    group_id: "",
    date_from: "",
    date_to: "",
  })

  const { post, loading: createLoading } = usePost()
  const { put, loading: updateLoading } = usePut()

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
          { id: 1, first_name: "Alice", last_name: "Johnson", group_id: 1 },
          { id: 2, first_name: "David", last_name: "Smith", group_id: 2 },
          { id: 3, first_name: "Emma", last_name: "Wilson", group_id: 3 },
          { id: 4, first_name: "James", last_name: "Brown", group_id: 1 },
        ]

        const mockAttendance = [
          {
            id: 1,
            group_id: 1,
            group_name: "React Fundamentals - Morning",
            course_code: "REACT101",
            date: "2024-03-15",
            session_type: "Regular Class",
            total_students: 2,
            present_count: 2,
            absent_count: 0,
            late_count: 0,
            attendance_rate: 100,
            notes: "Good participation from all students",
            created_at: "2024-03-15T10:30:00Z",
          },
          {
            id: 2,
            group_id: 2,
            group_name: "JavaScript Advanced - Evening",
            course_code: "JS201",
            date: "2024-03-14",
            session_type: "Lab Session",
            total_students: 1,
            present_count: 1,
            absent_count: 0,
            late_count: 0,
            attendance_rate: 100,
            notes: "Practical session on async programming",
            created_at: "2024-03-14T18:00:00Z",
          },
          {
            id: 3,
            group_id: 3,
            group_name: "Design Principles - Weekend",
            course_code: "DESIGN101",
            date: "2024-03-13",
            session_type: "Workshop",
            total_students: 1,
            present_count: 0,
            absent_count: 1,
            late_count: 0,
            attendance_rate: 0,
            notes: "Student was sick",
            created_at: "2024-03-13T10:00:00Z",
          },
        ]

        setGroups(mockGroups)
        setStudents(mockStudents)
        setAttendanceData(mockAttendance)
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
      key: "date",
      label: "Date",
      sortable: true,
      render: (date) => new Date(date).toLocaleDateString(),
    },
    {
      key: "group_name",
      label: "Group",
      sortable: true,
      render: (_, attendance) => (
        <div>
          <p className="font-medium text-sm">{attendance.group_name}</p>
          <p className="text-xs text-gray-500">{attendance.course_code}</p>
        </div>
      ),
    },
    {
      key: "session_type",
      label: "Session Type",
      render: (type) => (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
          {type}
        </span>
      ),
    },
    {
      key: "attendance_summary",
      label: "Attendance",
      render: (_, attendance) => (
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1">
            <CheckCircle className="h-4 w-4 text-green-500" />
            <span className="text-sm">{attendance.present_count}</span>
          </div>
          <div className="flex items-center space-x-1">
            <XCircle className="h-4 w-4 text-red-500" />
            <span className="text-sm">{attendance.absent_count}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Clock className="h-4 w-4 text-yellow-500" />
            <span className="text-sm">{attendance.late_count}</span>
          </div>
        </div>
      ),
    },
    {
      key: "attendance_rate",
      label: "Rate",
      sortable: true,
      render: (rate) => (
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium">{rate}%</span>
          <div className="w-16 bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full ${
                rate >= 80 ? "bg-green-500" : rate >= 60 ? "bg-yellow-500" : "bg-red-500"
              }`}
              style={{ width: `${rate}%` }}
            ></div>
          </div>
        </div>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (_, attendance) => (
        <div className="flex items-center space-x-2">
          <Button size="sm" variant="outline" onClick={() => handleView(attendance)}>
            View Details
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleEdit(attendance)}>
            Edit
          </Button>
        </div>
      ),
    },
  ]

  const handleAdd = () => {
    setSelectedAttendance(null)
    setModalMode("create")
    setShowModal(true)
  }

  const handleEdit = (attendance) => {
    setSelectedAttendance(attendance)
    setModalMode("edit")
    setShowModal(true)
  }

  const handleView = (attendance) => {
    setSelectedAttendance(attendance)
    setModalMode("view")
    setShowModal(true)
  }

  const handleSubmit = async (formData) => {
    try {
      if (modalMode === "create") {
        const selectedGroup = groups.find((g) => g.id == formData.group_id)
        const presentCount = formData.records.filter((r) => r.status === "Present").length
        const absentCount = formData.records.filter((r) => r.status === "Absent").length
        const lateCount = formData.records.filter((r) => r.status === "Late").length
        const totalStudents = formData.records.length

        const newAttendance = {
          id: Date.now(),
          ...formData,
          group_name: selectedGroup?.name,
          course_code: selectedGroup?.course_code,
          total_students: totalStudents,
          present_count: presentCount,
          absent_count: absentCount,
          late_count: lateCount,
          attendance_rate: totalStudents > 0 ? Math.round((presentCount / totalStudents) * 100) : 0,
          created_at: new Date().toISOString(),
        }
        setAttendanceData((prev) => [newAttendance, ...prev])
        toast.success("Attendance recorded successfully")
      } else if (modalMode === "edit") {
        const selectedGroup = groups.find((g) => g.id == formData.group_id)
        const presentCount = formData.records.filter((r) => r.status === "Present").length
        const absentCount = formData.records.filter((r) => r.status === "Absent").length
        const lateCount = formData.records.filter((r) => r.status === "Late").length
        const totalStudents = formData.records.length

        const updatedAttendance = {
          ...selectedAttendance,
          ...formData,
          group_name: selectedGroup?.name,
          course_code: selectedGroup?.course_code,
          total_students: totalStudents,
          present_count: presentCount,
          absent_count: absentCount,
          late_count: lateCount,
          attendance_rate: totalStudents > 0 ? Math.round((presentCount / totalStudents) * 100) : 0,
        }
        setAttendanceData((prev) => prev.map((a) => (a.id === selectedAttendance.id ? updatedAttendance : a)))
        toast.success("Attendance updated successfully")
      }
      setShowModal(false)
    } catch (error) {
      toast.error(`Failed to ${modalMode} attendance`)
    }
  }

  const canManageAttendance = ["SuperAdmin", "Administrator", "Teacher"].includes(user?.role)

  if (!canManageAttendance) {
    return (
      <div className="space-y-6">
        <PageHeader title="Attendance" description="Track student attendance" />
        <Alert type="warning" title="Access Denied" message="You don't have permission to manage attendance." />
      </div>
    )
  }

  const totalSessions = attendanceData.length
  const averageAttendance =
    attendanceData.length > 0
      ? Math.round(attendanceData.reduce((sum, session) => sum + session.attendance_rate, 0) / attendanceData.length)
      : 0
  const totalStudentsTracked = attendanceData.reduce((sum, session) => sum + session.total_students, 0)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance"
        description="Track student attendance"
        action={
          <div className="flex space-x-2">
            <Button variant="outline" onClick={() => toast.success("Report exported")}>
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
            <Button onClick={handleAdd}>
              <UserCheck className="h-4 w-4 mr-2" />
              Take Attendance
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="card p-4">
          <div className="flex items-center space-x-3">
            <Calendar className="h-8 w-8 text-blue-500" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Sessions</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{totalSessions}</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center space-x-3">
            <CheckCircle className="h-8 w-8 text-green-500" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Avg Attendance</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{averageAttendance}%</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center space-x-3">
            <Users className="h-8 w-8 text-orange-500" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Students Tracked</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{totalStudentsTracked}</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center space-x-3">
            <UserCheck className="h-8 w-8 text-purple-500" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">This Week</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {
                  attendanceData.filter((a) => {
                    const sessionDate = new Date(a.date)
                    const weekAgo = new Date()
                    weekAgo.setDate(weekAgo.getDate() - 7)
                    return sessionDate >= weekAgo
                  }).length
                }
              </p>
            </div>
          </div>
        </div>
      </div>

      <DataTable
        data={attendanceData}
        columns={columns}
        loading={loading}
        searchPlaceholder="Search attendance records..."
        onAdd={handleAdd}
        addButtonText="Take Attendance"
      />

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={
          modalMode === "create" ? "Take Attendance" : modalMode === "edit" ? "Edit Attendance" : "Attendance Details"
        }
        size="xl"
      >
        {modalMode === "view" ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Group</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                  {selectedAttendance?.group_name} ({selectedAttendance?.course_code})
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Date</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                  {selectedAttendance?.date && new Date(selectedAttendance.date).toLocaleDateString()}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Session Type</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">{selectedAttendance?.session_type}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Attendance Rate</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">{selectedAttendance?.attendance_rate}%</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <p className="text-2xl font-bold text-green-600">{selectedAttendance?.present_count}</p>
                <p className="text-sm text-green-600">Present</p>
              </div>
              <div className="text-center p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <p className="text-2xl font-bold text-red-600">{selectedAttendance?.absent_count}</p>
                <p className="text-sm text-red-600">Absent</p>
              </div>
              <div className="text-center p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <p className="text-2xl font-bold text-yellow-600">{selectedAttendance?.late_count}</p>
                <p className="text-sm text-yellow-600">Late</p>
              </div>
            </div>
            {selectedAttendance?.notes && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Notes</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">{selectedAttendance.notes}</p>
              </div>
            )}
            <div className="flex justify-end">
              <Button variant="outline" onClick={() => setShowModal(false)}>
                Close
              </Button>
            </div>
          </div>
        ) : (
          <AttendanceForm
            attendance={selectedAttendance}
            groups={groups}
            students={students}
            onSubmit={handleSubmit}
            onCancel={() => setShowModal(false)}
            loading={createLoading || updateLoading}
          />
        )}
      </Modal>
    </div>
  )
}

export default Attendance
