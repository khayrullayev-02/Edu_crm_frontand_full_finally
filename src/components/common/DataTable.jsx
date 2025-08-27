"use client"

import { useState } from "react"
import Table from "../ui/Table"
import SearchInput from "../ui/SearchInput"
import Pagination from "../ui/Pagination"
import Button from "../ui/Button"
import { Plus, Filter } from "lucide-react"

const DataTable = ({
  title,
  data = [],
  columns = [],
  loading = false,
  searchable = true,
  searchPlaceholder = "Search...",
  onAdd,
  onEdit,
  onDelete,
  addButtonText = "Add New",
  pagination = true,
  itemsPerPage = 10,
}) => {
  const [searchTerm, setSearchTerm] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [sortField, setSortField] = useState("")
  const [sortDirection, setSortDirection] = useState("asc")

  // Filter data based on search term
  const filteredData =
    searchable && searchTerm
      ? data.filter((item) =>
          columns.some((column) =>
            String(item[column.key] || "")
              .toLowerCase()
              .includes(searchTerm.toLowerCase()),
          ),
        )
      : data

  // Sort data
  const sortedData = sortField
    ? [...filteredData].sort((a, b) => {
        const aVal = a[sortField] || ""
        const bVal = b[sortField] || ""

        if (sortDirection === "asc") {
          return aVal > bVal ? 1 : -1
        } else {
          return aVal < bVal ? 1 : -1
        }
      })
    : filteredData

  // Paginate data
  const totalPages = Math.ceil(sortedData.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedData = pagination ? sortedData.slice(startIndex, startIndex + itemsPerPage) : sortedData

  const handleSort = (field, direction) => {
    setSortField(field)
    setSortDirection(direction)
  }

  const handleSearch = (value) => {
    setSearchTerm(value)
    setCurrentPage(1) // Reset to first page when searching
  }

  const handleClearSearch = () => {
    setSearchTerm("")
    setCurrentPage(1)
  }

  return (
    <div className="space-y-4">
      {/* Header with search and actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex-1">
          {searchable && (
            <SearchInput
              value={searchTerm}
              onChange={handleSearch}
              onClear={handleClearSearch}
              placeholder={searchPlaceholder}
              className="max-w-md"
            />
          )}
        </div>

        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
          {onAdd && (
            <Button onClick={onAdd} size="sm">
              <Plus className="w-4 h-4 mr-2" />
              {addButtonText}
            </Button>
          )}
        </div>
      </div>

      {/* Table */}
      <Table
        columns={columns}
        data={paginatedData}
        loading={loading}
        onSort={handleSort}
        sortField={sortField}
        sortDirection={sortDirection}
      />

      {/* Pagination */}
      {pagination && totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          itemsPerPage={itemsPerPage}
          totalItems={sortedData.length}
        />
      )}
    </div>
  )
}

export default DataTable
