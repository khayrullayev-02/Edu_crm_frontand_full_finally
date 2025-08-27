const AuthLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary-600 dark:text-primary-400">EduMaster CRM</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Education Management System</p>
        </div>
        {children}
      </div>
    </div>
  )
}

export default AuthLayout
