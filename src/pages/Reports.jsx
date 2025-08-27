"use client"

import { useState } from "react"
import { useFetch } from "../hooks/useApi"
import { reportsService } from "../services/reportsService"
import PageHeader from "../components/common/PageHeader"
import Button from "../components/ui/Button"
import Select from "../components/ui/Select"
import Input from "../components/ui/Input"
import LoadingSpinner from "../components/ui/LoadingSpinner"
import Alert from "../components/ui/Alert"

const Reports = () => {
  const [reportType, setReportType] = useState("students")
  const [dateRange, setDateRange] = useState("month")
  const [customDateFrom, setCustomDateFrom] = useState("")
  const [customDateTo, setCustomDateTo] = useState("")
  const [generating, setGenerating] = useState(false)

  const {
    data: reportData,
    loading,
    error,
  } = useFetch(() => reportsService.getReportData(reportType, dateRange), [reportType, dateRange])

  const handleGenerateReport = async () => {
    setGenerating(true)
    try {
      const report = await reportsService.generateReport({
        type: reportType,
        dateRange,
        customDateFrom,
        customDateTo,
      })

      // Create and download the report
      const blob = new Blob([report], { type: "application/pdf" })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${reportType}-report-${new Date().toISOString().split("T")[0]}.pdf`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error("Failed to generate report:", error)
    } finally {
      setGenerating(false)
    }
  }

  const reportTypes = [
    { value: "students", label: "Student Report" },
    { value: "courses", label: "Course Report" },
    { value: "attendance", label: "Attendance Report" },
    { value: "payments", label: "Financial Report" },
    { value: "performance", label: "Performance Report" },
  ]

  const dateRanges = [
    { value: "week", label: "This Week" },
    { value: "month", label: "This Month" },
    { value: "quarter", label: "This Quarter" },
    { value: "year", label: "This Year" },
    { value: "custom", label: "Custom Range" },
  ]

  if (loading) return <LoadingSpinner />
  if (error) return <Alert type="error" message="Failed to load report data" />

  return (
    <div className="space-y-6">
      <PageHeader title="Reports & Analytics" description="Generate comprehensive reports and analyze your data" />

      {/* Report Configuration */}
      <div className="card p-6">
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Report Configuration</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Select
            label="Report Type"
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            options={reportTypes}
          />
          <Select
            label="Date Range"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            options={dateRanges}
          />
          <div className="flex items-end">
            <Button onClick={handleGenerateReport} loading={generating} className="w-full">
              Generate Report
            </Button>
          </div>
        </div>

        {dateRange === "custom" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="From Date"
              type="date"
              value={customDateFrom}
              onChange={(e) => setCustomDateFrom(e.target.value)}
            />
            <Input label="To Date" type="date" value={customDateTo} onChange={(e) => setCustomDateTo(e.target.value)} />
          </div>
        )}
      </div>

      {/* Report Preview */}
      <div className="card p-6">
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Report Preview</h3>

        {reportData && (
          <div className="space-y-6">
            {/* Summary Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {reportData.summary?.map((stat, index) => (
                <div key={index} className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{stat.label}</p>
                  <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">{stat.value}</p>
                  {stat.change && (
                    <p className={`text-sm ${stat.change > 0 ? "text-green-600" : "text-red-600"}`}>
                      {stat.change > 0 ? "+" : ""}
                      {stat.change}%
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Chart Placeholder */}
            <div className="bg-gray-50 dark:bg-gray-800 p-8 rounded-lg text-center">
              <div className="text-gray-400 dark:text-gray-600">
                <svg className="w-16 h-16 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                </svg>
                <p className="text-lg font-medium">Chart Visualization</p>
                <p className="text-sm">Interactive charts will be displayed here</p>
              </div>
            </div>

            {/* Data Table */}
            {reportData.data && (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      {reportData.columns?.map((column, index) => (
                        <th
                          key={index}
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                        >
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                    {reportData.data.slice(0, 10).map((row, index) => (
                      <tr key={index}>
                        {Object.values(row).map((cell, cellIndex) => (
                          <td
                            key={cellIndex}
                            className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100"
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {reportData.data.length > 10 && (
                  <div className="px-6 py-3 text-sm text-gray-500 dark:text-gray-400 text-center">
                    Showing 10 of {reportData.data.length} records. Generate full report to see all data.
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default Reports
