"use client"

import { useState, useEffect } from "react"
import { Edit, Trash2, Eye, CreditCard, DollarSign, Receipt, AlertCircle, Download, Plus } from "lucide-react"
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

const PaymentForm = ({ payment, students, onSubmit, onCancel, loading }) => {
  const [formData, setFormData] = useState({
    student_id: payment?.student_id || "",
    amount: payment?.amount || "",
    payment_method: payment?.payment_method || "Cash",
    payment_type: payment?.payment_type || "Course Fee",
    description: payment?.description || "",
    payment_date: payment?.payment_date || new Date().toISOString().split("T")[0],
    due_date: payment?.due_date || "",
    status: payment?.status || "Completed",
  })
  const [errors, setErrors] = useState({})

  const studentOptions = students.map((student) => ({
    value: student.id,
    label: `${student.first_name} ${student.last_name}`,
  }))

  const paymentMethodOptions = [
    { value: "Cash", label: "Cash" },
    { value: "Card", label: "Credit/Debit Card" },
    { value: "Bank Transfer", label: "Bank Transfer" },
    { value: "Online", label: "Online Payment" },
    { value: "Check", label: "Check" },
  ]

  const paymentTypeOptions = [
    { value: "Course Fee", label: "Course Fee" },
    { value: "Registration Fee", label: "Registration Fee" },
    { value: "Exam Fee", label: "Exam Fee" },
    { value: "Material Fee", label: "Material Fee" },
    { value: "Late Fee", label: "Late Fee" },
    { value: "Other", label: "Other" },
  ]

  const statusOptions = [
    { value: "Pending", label: "Pending" },
    { value: "Completed", label: "Completed" },
    { value: "Failed", label: "Failed" },
    { value: "Refunded", label: "Refunded" },
  ]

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

  const validateForm = () => {
    const newErrors = {}

    if (!formData.student_id) newErrors.student_id = "Student is required"
    if (!formData.amount) newErrors.amount = "Amount is required"
    if (!formData.payment_method) newErrors.payment_method = "Payment method is required"
    if (!formData.payment_type) newErrors.payment_type = "Payment type is required"
    if (!formData.payment_date) newErrors.payment_date = "Payment date is required"

    if (formData.amount && Number.parseFloat(formData.amount) <= 0) {
      newErrors.amount = "Amount must be greater than 0"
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
        <Select
          label="Student"
          name="student_id"
          value={formData.student_id}
          onChange={handleChange}
          options={studentOptions}
          error={errors.student_id}
          required
        />
        <Input
          label="Amount ($)"
          name="amount"
          type="number"
          value={formData.amount}
          onChange={handleChange}
          error={errors.amount}
          min="0"
          step="0.01"
          required
        />
        <Select
          label="Payment Method"
          name="payment_method"
          value={formData.payment_method}
          onChange={handleChange}
          options={paymentMethodOptions}
          error={errors.payment_method}
          required
        />
        <Select
          label="Payment Type"
          name="payment_type"
          value={formData.payment_type}
          onChange={handleChange}
          options={paymentTypeOptions}
          error={errors.payment_type}
          required
        />
        <Input
          label="Payment Date"
          name="payment_date"
          type="date"
          value={formData.payment_date}
          onChange={handleChange}
          error={errors.payment_date}
          required
        />
        <Input label="Due Date" name="due_date" type="date" value={formData.due_date} onChange={handleChange} />
        <Select
          label="Status"
          name="status"
          value={formData.status}
          onChange={handleChange}
          options={statusOptions}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={3}
          className="input-field"
          placeholder="Payment description or notes..."
        />
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {payment ? "Update Payment" : "Record Payment"}
        </Button>
      </div>
    </form>
  )
}

const Payments = () => {
  const { user } = useAuth()
  const [payments, setPayments] = useState([])
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [selectedPayment, setSelectedPayment] = useState(null)
  const [modalMode, setModalMode] = useState("create")

  const { post, loading: createLoading } = usePost()
  const { put, loading: updateLoading } = usePut()
  const { deleteItem, loading: deleteLoading } = useDelete()

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        await new Promise((resolve) => setTimeout(resolve, 1000))

        const mockStudents = [
          { id: 1, first_name: "Alice", last_name: "Johnson" },
          { id: 2, first_name: "David", last_name: "Smith" },
          { id: 3, first_name: "Emma", last_name: "Wilson" },
          { id: 4, first_name: "James", last_name: "Brown" },
        ]

        const mockPayments = [
          {
            id: 1,
            student_id: 1,
            student_name: "Alice Johnson",
            amount: 299.99,
            payment_method: "Card",
            payment_type: "Course Fee",
            description: "React Fundamentals course payment",
            payment_date: "2024-03-01",
            due_date: "2024-02-28",
            status: "Completed",
            created_at: "2024-03-01T10:30:00Z",
          },
          {
            id: 2,
            student_id: 2,
            student_name: "David Smith",
            amount: 399.99,
            payment_method: "Bank Transfer",
            payment_type: "Course Fee",
            description: "Advanced JavaScript course payment",
            payment_date: "2024-03-05",
            due_date: "2024-03-01",
            status: "Completed",
            created_at: "2024-03-05T14:15:00Z",
          },
          {
            id: 3,
            student_id: 3,
            student_name: "Emma Wilson",
            amount: 50.0,
            payment_method: "Cash",
            payment_type: "Exam Fee",
            description: "Design principles exam fee",
            payment_date: "2024-03-10",
            due_date: "2024-03-15",
            status: "Pending",
            created_at: "2024-03-10T09:00:00Z",
          },
          {
            id: 4,
            student_id: 4,
            student_name: "James Brown",
            amount: 199.99,
            payment_method: "Online",
            payment_type: "Registration Fee",
            description: "New student registration",
            payment_date: "2024-03-12",
            due_date: "2024-03-10",
            status: "Failed",
            created_at: "2024-03-12T16:45:00Z",
          },
        ]

        setStudents(mockStudents)
        setPayments(mockPayments)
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
      key: "student_name",
      label: "Student",
      sortable: true,
    },
    {
      key: "amount",
      label: "Amount",
      sortable: true,
      render: (amount) => `$${Number.parseFloat(amount).toFixed(2)}`,
    },
    {
      key: "payment_type",
      label: "Type",
      sortable: true,
      render: (type) => (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
          {type}
        </span>
      ),
    },
    {
      key: "payment_method",
      label: "Method",
      render: (method) => method,
    },
    {
      key: "payment_date",
      label: "Payment Date",
      sortable: true,
      render: (date) => new Date(date).toLocaleDateString(),
    },
    {
      key: "due_date",
      label: "Due Date",
      sortable: true,
      render: (date) => (date ? new Date(date).toLocaleDateString() : "N/A"),
    },
    {
      key: "status",
      label: "Status",
      render: (status) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            status === "Completed"
              ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
              : status === "Pending"
                ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                : status === "Failed"
                  ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                  : "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
          }`}
        >
          {status}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (_, payment) => (
        <div className="flex items-center space-x-2">
          <Button size="sm" variant="outline" onClick={() => handleView(payment)}>
            <Eye className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleEdit(payment)}>
            <Edit className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleDownloadReceipt(payment)}>
            <Download className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="danger" onClick={() => handleDelete(payment)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ]

  const handleAdd = () => {
    setSelectedPayment(null)
    setModalMode("create")
    setShowModal(true)
  }

  const handleEdit = (payment) => {
    setSelectedPayment(payment)
    setModalMode("edit")
    setShowModal(true)
  }

  const handleView = (payment) => {
    setSelectedPayment(payment)
    setModalMode("view")
    setShowModal(true)
  }

  const handleDelete = async (payment) => {
    if (window.confirm(`Are you sure you want to delete this payment record?`)) {
      try {
        setPayments((prev) => prev.filter((p) => p.id !== payment.id))
        toast.success("Payment deleted successfully")
      } catch (error) {
        toast.error("Failed to delete payment")
      }
    }
  }

  const handleDownloadReceipt = (payment) => {
    toast.success("Receipt download started")
    // Implement receipt download logic
  }

  const handleSubmit = async (formData) => {
    try {
      if (modalMode === "create") {
        const selectedStudent = students.find((s) => s.id == formData.student_id)
        const newPayment = {
          id: Date.now(),
          ...formData,
          student_name: `${selectedStudent?.first_name} ${selectedStudent?.last_name}`,
          created_at: new Date().toISOString(),
        }
        setPayments((prev) => [newPayment, ...prev])
        toast.success("Payment recorded successfully")
      } else if (modalMode === "edit") {
        const selectedStudent = students.find((s) => s.id == formData.student_id)
        const updatedPayment = {
          ...selectedPayment,
          ...formData,
          student_name: `${selectedStudent?.first_name} ${selectedStudent?.last_name}`,
        }
        setPayments((prev) => prev.map((p) => (p.id === selectedPayment.id ? updatedPayment : p)))
        toast.success("Payment updated successfully")
      }
      setShowModal(false)
    } catch (error) {
      toast.error(`Failed to ${modalMode} payment`)
    }
  }

  const canManagePayments = ["SuperAdmin", "Administrator", "Accountant"].includes(user?.role)

  if (!canManagePayments) {
    return (
      <div className="space-y-6">
        <PageHeader title="Payments" description="Manage payments and invoices" />
        <Alert type="warning" title="Access Denied" message="You don't have permission to manage payments." />
      </div>
    )
  }

  const totalRevenue = payments
    .filter((p) => p.status === "Completed")
    .reduce((sum, payment) => sum + Number.parseFloat(payment.amount), 0)
  const pendingAmount = payments
    .filter((p) => p.status === "Pending")
    .reduce((sum, payment) => sum + Number.parseFloat(payment.amount), 0)
  const overduePayments = payments.filter(
    (p) => p.due_date && new Date(p.due_date) < new Date() && p.status === "Pending",
  ).length

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments"
        description="Manage payments and invoices"
        action={
          <Button onClick={handleAdd}>
            <Plus className="h-4 w-4 mr-2" />
            Record Payment
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="card p-4">
          <div className="flex items-center space-x-3">
            <DollarSign className="h-8 w-8 text-green-500" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">${totalRevenue.toFixed(2)}</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center space-x-3">
            <CreditCard className="h-8 w-8 text-blue-500" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Pending Amount</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">${pendingAmount.toFixed(2)}</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center space-x-3">
            <Receipt className="h-8 w-8 text-orange-500" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Payments</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{payments.length}</p>
            </div>
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center space-x-3">
            <AlertCircle className="h-8 w-8 text-red-500" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Overdue</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{overduePayments}</p>
            </div>
          </div>
        </div>
      </div>

      <DataTable
        data={payments}
        columns={columns}
        loading={loading}
        searchPlaceholder="Search payments..."
        onAdd={handleAdd}
        addButtonText="Record Payment"
      />

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={
          modalMode === "create" ? "Record New Payment" : modalMode === "edit" ? "Edit Payment" : "Payment Details"
        }
        size="lg"
      >
        {modalMode === "view" ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Student</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">{selectedPayment?.student_name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Amount</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                  ${Number.parseFloat(selectedPayment?.amount || 0).toFixed(2)}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Payment Type</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">{selectedPayment?.payment_type}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Payment Method</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">{selectedPayment?.payment_method}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Payment Date</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                  {selectedPayment?.payment_date && new Date(selectedPayment.payment_date).toLocaleDateString()}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Due Date</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">
                  {selectedPayment?.due_date ? new Date(selectedPayment.due_date).toLocaleDateString() : "N/A"}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">{selectedPayment?.status}</p>
              </div>
            </div>
            {selectedPayment?.description && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-gray-100">{selectedPayment.description}</p>
              </div>
            )}
            <div className="flex justify-end space-x-3">
              <Button variant="outline" onClick={() => handleDownloadReceipt(selectedPayment)}>
                <Download className="h-4 w-4 mr-2" />
                Download Receipt
              </Button>
              <Button variant="outline" onClick={() => setShowModal(false)}>
                Close
              </Button>
            </div>
          </div>
        ) : (
          <PaymentForm
            payment={selectedPayment}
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

export default Payments
