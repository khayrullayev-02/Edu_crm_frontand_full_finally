"use client"
import { CheckCircle, AlertCircle, XCircle, Info, X } from "lucide-react"

const Alert = ({ type = "info", title, message, onClose, className = "" }) => {
  const types = {
    success: {
      bg: "bg-green-50 dark:bg-green-900/20",
      border: "border-green-200 dark:border-green-800",
      icon: CheckCircle,
      iconColor: "text-green-400",
      titleColor: "text-green-800 dark:text-green-200",
      messageColor: "text-green-700 dark:text-green-300",
    },
    error: {
      bg: "bg-red-50 dark:bg-red-900/20",
      border: "border-red-200 dark:border-red-800",
      icon: XCircle,
      iconColor: "text-red-400",
      titleColor: "text-red-800 dark:text-red-200",
      messageColor: "text-red-700 dark:text-red-300",
    },
    warning: {
      bg: "bg-yellow-50 dark:bg-yellow-900/20",
      border: "border-yellow-200 dark:border-yellow-800",
      icon: AlertCircle,
      iconColor: "text-yellow-400",
      titleColor: "text-yellow-800 dark:text-yellow-200",
      messageColor: "text-yellow-700 dark:text-yellow-300",
    },
    info: {
      bg: "bg-blue-50 dark:bg-blue-900/20",
      border: "border-blue-200 dark:border-blue-800",
      icon: Info,
      iconColor: "text-blue-400",
      titleColor: "text-blue-800 dark:text-blue-200",
      messageColor: "text-blue-700 dark:text-blue-300",
    },
  }

  const config = types[type]
  const Icon = config.icon

  return (
    <div className={`rounded-md border p-4 ${config.bg} ${config.border} ${className}`}>
      <div className="flex">
        <div className="flex-shrink-0">
          <Icon className={`h-5 w-5 ${config.iconColor}`} />
        </div>
        <div className="ml-3 flex-1">
          {title && <h3 className={`text-sm font-medium ${config.titleColor}`}>{title}</h3>}
          {message && <div className={`${title ? "mt-2" : ""} text-sm ${config.messageColor}`}>{message}</div>}
        </div>
        {onClose && (
          <div className="ml-auto pl-3">
            <div className="-mx-1.5 -my-1.5">
              <button
                onClick={onClose}
                className={`inline-flex rounded-md p-1.5 focus:outline-none focus:ring-2 focus:ring-offset-2 ${config.iconColor} hover:bg-gray-100 dark:hover:bg-gray-800`}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Alert
