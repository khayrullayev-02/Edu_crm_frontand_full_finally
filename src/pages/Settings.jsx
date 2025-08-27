"use client"

import { useState } from "react"
import { useAuth } from "../hooks/useAuth"
import { usePut } from "../hooks/useApi"
import { settingsService } from "../services/settingsService"
import PageHeader from "../components/common/PageHeader"
import Button from "../components/ui/Button"
import Input from "../components/ui/Input"
import Select from "../components/ui/Select"
import Alert from "../components/ui/Alert"

const Settings = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState("general")
  const [generalSettings, setGeneralSettings] = useState({
    siteName: "EduMaster CRM",
    siteDescription: "Educational Management System",
    contactEmail: "admin@edumaster.com",
    timezone: "UTC",
    dateFormat: "MM/DD/YYYY",
    currency: "USD",
  })
  const [emailSettings, setEmailSettings] = useState({
    smtpHost: "",
    smtpPort: "587",
    smtpUsername: "",
    smtpPassword: "",
    fromEmail: "",
    fromName: "EduMaster CRM",
  })
  const [securitySettings, setSecuritySettings] = useState({
    passwordMinLength: "8",
    requireUppercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
    sessionTimeout: "30",
    twoFactorAuth: false,
  })

  const { execute: updateSettings, loading: updating } = usePut(settingsService.updateSettings)

  const handleGeneralSubmit = async (e) => {
    e.preventDefault()
    try {
      await updateSettings("general", generalSettings)
    } catch (error) {
      console.error("Failed to update general settings:", error)
    }
  }

  const handleEmailSubmit = async (e) => {
    e.preventDefault()
    try {
      await updateSettings("email", emailSettings)
    } catch (error) {
      console.error("Failed to update email settings:", error)
    }
  }

  const handleSecuritySubmit = async (e) => {
    e.preventDefault()
    try {
      await updateSettings("security", securitySettings)
    } catch (error) {
      console.error("Failed to update security settings:", error)
    }
  }

  const tabs = [
    { id: "general", label: "General" },
    { id: "email", label: "Email" },
    { id: "security", label: "Security" },
    { id: "backup", label: "Backup" },
  ]

  // Only allow SuperAdmin and Administrator to access settings
  if (!["SuperAdmin", "Administrator"].includes(user?.role)) {
    return (
      <div className="space-y-6">
        <PageHeader title="Settings" description="Configure system settings" />
        <Alert type="error" message="You don't have permission to access system settings." />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader title="System Settings" description="Configure system-wide settings and preferences" />

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? "border-blue-500 text-blue-600 dark:text-blue-400"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* General Settings */}
      {activeTab === "general" && (
        <div className="card p-6">
          <form onSubmit={handleGeneralSubmit} className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">General Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Site Name"
                value={generalSettings.siteName}
                onChange={(e) => setGeneralSettings({ ...generalSettings, siteName: e.target.value })}
                required
              />
              <Input
                label="Contact Email"
                type="email"
                value={generalSettings.contactEmail}
                onChange={(e) => setGeneralSettings({ ...generalSettings, contactEmail: e.target.value })}
                required
              />
              <Select
                label="Timezone"
                value={generalSettings.timezone}
                onChange={(e) => setGeneralSettings({ ...generalSettings, timezone: e.target.value })}
                options={[
                  { value: "UTC", label: "UTC" },
                  { value: "America/New_York", label: "Eastern Time" },
                  { value: "America/Chicago", label: "Central Time" },
                  { value: "America/Denver", label: "Mountain Time" },
                  { value: "America/Los_Angeles", label: "Pacific Time" },
                ]}
              />
              <Select
                label="Date Format"
                value={generalSettings.dateFormat}
                onChange={(e) => setGeneralSettings({ ...generalSettings, dateFormat: e.target.value })}
                options={[
                  { value: "MM/DD/YYYY", label: "MM/DD/YYYY" },
                  { value: "DD/MM/YYYY", label: "DD/MM/YYYY" },
                  { value: "YYYY-MM-DD", label: "YYYY-MM-DD" },
                ]}
              />
              <Select
                label="Currency"
                value={generalSettings.currency}
                onChange={(e) => setGeneralSettings({ ...generalSettings, currency: e.target.value })}
                options={[
                  { value: "USD", label: "USD ($)" },
                  { value: "EUR", label: "EUR (€)" },
                  { value: "GBP", label: "GBP (£)" },
                  { value: "JPY", label: "JPY (¥)" },
                ]}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Site Description
              </label>
              <textarea
                value={generalSettings.siteDescription}
                onChange={(e) => setGeneralSettings({ ...generalSettings, siteDescription: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-gray-100"
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit" loading={updating}>
                Save General Settings
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Email Settings */}
      {activeTab === "email" && (
        <div className="card p-6">
          <form onSubmit={handleEmailSubmit} className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Email Configuration</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="SMTP Host"
                value={emailSettings.smtpHost}
                onChange={(e) => setEmailSettings({ ...emailSettings, smtpHost: e.target.value })}
                placeholder="smtp.gmail.com"
              />
              <Input
                label="SMTP Port"
                value={emailSettings.smtpPort}
                onChange={(e) => setEmailSettings({ ...emailSettings, smtpPort: e.target.value })}
                placeholder="587"
              />
              <Input
                label="SMTP Username"
                value={emailSettings.smtpUsername}
                onChange={(e) => setEmailSettings({ ...emailSettings, smtpUsername: e.target.value })}
                placeholder="your-email@gmail.com"
              />
              <Input
                label="SMTP Password"
                type="password"
                value={emailSettings.smtpPassword}
                onChange={(e) => setEmailSettings({ ...emailSettings, smtpPassword: e.target.value })}
                placeholder="Your app password"
              />
              <Input
                label="From Email"
                type="email"
                value={emailSettings.fromEmail}
                onChange={(e) => setEmailSettings({ ...emailSettings, fromEmail: e.target.value })}
                placeholder="noreply@edumaster.com"
              />
              <Input
                label="From Name"
                value={emailSettings.fromName}
                onChange={(e) => setEmailSettings({ ...emailSettings, fromName: e.target.value })}
                placeholder="EduMaster CRM"
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit" loading={updating}>
                Save Email Settings
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Security Settings */}
      {activeTab === "security" && (
        <div className="card p-6">
          <form onSubmit={handleSecuritySubmit} className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Security Configuration</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Minimum Password Length"
                type="number"
                value={securitySettings.passwordMinLength}
                onChange={(e) => setSecuritySettings({ ...securitySettings, passwordMinLength: e.target.value })}
                min="6"
                max="20"
              />
              <Input
                label="Session Timeout (minutes)"
                type="number"
                value={securitySettings.sessionTimeout}
                onChange={(e) => setSecuritySettings({ ...securitySettings, sessionTimeout: e.target.value })}
                min="5"
                max="480"
              />
            </div>
            <div className="space-y-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="requireUppercase"
                  checked={securitySettings.requireUppercase}
                  onChange={(e) => setSecuritySettings({ ...securitySettings, requireUppercase: e.target.checked })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="requireUppercase" className="ml-2 block text-sm text-gray-900 dark:text-gray-100">
                  Require uppercase letters in passwords
                </label>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="requireNumbers"
                  checked={securitySettings.requireNumbers}
                  onChange={(e) => setSecuritySettings({ ...securitySettings, requireNumbers: e.target.checked })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="requireNumbers" className="ml-2 block text-sm text-gray-900 dark:text-gray-100">
                  Require numbers in passwords
                </label>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="requireSpecialChars"
                  checked={securitySettings.requireSpecialChars}
                  onChange={(e) => setSecuritySettings({ ...securitySettings, requireSpecialChars: e.target.checked })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="requireSpecialChars" className="ml-2 block text-sm text-gray-900 dark:text-gray-100">
                  Require special characters in passwords
                </label>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="twoFactorAuth"
                  checked={securitySettings.twoFactorAuth}
                  onChange={(e) => setSecuritySettings({ ...securitySettings, twoFactorAuth: e.target.checked })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="twoFactorAuth" className="ml-2 block text-sm text-gray-900 dark:text-gray-100">
                  Enable two-factor authentication
                </label>
              </div>
            </div>
            <div className="flex justify-end">
              <Button type="submit" loading={updating}>
                Save Security Settings
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Backup Settings */}
      {activeTab === "backup" && (
        <div className="card p-6">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-6">Backup & Restore</h3>
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div>
                <h4 className="font-medium text-gray-900 dark:text-gray-100">Database Backup</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">Create a backup of your database</p>
              </div>
              <Button variant="outline">Create Backup</Button>
            </div>
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div>
                <h4 className="font-medium text-gray-900 dark:text-gray-100">System Export</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">Export all system data</p>
              </div>
              <Button variant="outline">Export Data</Button>
            </div>
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div>
                <h4 className="font-medium text-gray-900 dark:text-gray-100">Restore from Backup</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">Restore system from backup file</p>
              </div>
              <Button variant="outline">Restore</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Settings
