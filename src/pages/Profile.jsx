"use client"

import { useState } from "react"
import { useAuth } from "../hooks/useAuth"
import { usePut } from "../hooks/useApi"
import { authService } from "../services/auth"
import PageHeader from "../components/common/PageHeader"
import Button from "../components/ui/Button"
import Input from "../components/ui/Input"
import Select from "../components/ui/Select"

const Profile = () => {
  const { user, updateUser } = useAuth()
  const [activeTab, setActiveTab] = useState("profile")
  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    email: user?.email || "",
    phone: user?.phone || "",
    department: user?.department || "",
    position: user?.position || "",
    bio: user?.bio || "",
  })
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })
  const [preferencesForm, setPreferencesForm] = useState({
    theme: user?.preferences?.theme || "system",
    language: user?.preferences?.language || "en",
    notifications: user?.preferences?.notifications || true,
    emailNotifications: user?.preferences?.emailNotifications || true,
  })

  const { execute: updateProfile, loading: updatingProfile } = usePut(authService.updateProfile)
  const { execute: changePassword, loading: changingPassword } = usePut(authService.changePassword)
  const { execute: updatePreferences, loading: updatingPreferences } = usePut(authService.updatePreferences)

  const handleProfileSubmit = async (e) => {
    e.preventDefault()
    try {
      const updatedUser = await updateProfile(profileForm)
      updateUser(updatedUser)
    } catch (error) {
      console.error("Failed to update profile:", error)
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert("New passwords don't match")
      return
    }
    try {
      await changePassword(passwordForm)
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" })
    } catch (error) {
      console.error("Failed to change password:", error)
    }
  }

  const handlePreferencesSubmit = async (e) => {
    e.preventDefault()
    try {
      const updatedUser = await updatePreferences(preferencesForm)
      updateUser(updatedUser)
    } catch (error) {
      console.error("Failed to update preferences:", error)
    }
  }

  const tabs = [
    { id: "profile", label: "Profile Information" },
    { id: "security", label: "Security" },
    { id: "preferences", label: "Preferences" },
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="Profile Settings" description="Manage your account information and preferences" />

      {/* Profile Header */}
      <div className="card p-6">
        <div className="flex items-center space-x-6">
          <div className="w-20 h-20 bg-blue-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
            {user?.firstName?.charAt(0)}
            {user?.lastName?.charAt(0)}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {user?.firstName} {user?.lastName}
            </h2>
            <p className="text-gray-600 dark:text-gray-400">{user?.email}</p>
            <p className="text-sm text-gray-500 dark:text-gray-500">
              {user?.role} • {user?.department}
            </p>
          </div>
        </div>
      </div>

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

      {/* Tab Content */}
      {activeTab === "profile" && (
        <div className="card p-6">
          <form onSubmit={handleProfileSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="First Name"
                value={profileForm.firstName}
                onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                required
              />
              <Input
                label="Last Name"
                value={profileForm.lastName}
                onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                required
              />
              <Input
                label="Email"
                type="email"
                value={profileForm.email}
                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                required
              />
              <Input
                label="Phone"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              />
              <Input
                label="Department"
                value={profileForm.department}
                onChange={(e) => setProfileForm({ ...profileForm, department: e.target.value })}
              />
              <Input
                label="Position"
                value={profileForm.position}
                onChange={(e) => setProfileForm({ ...profileForm, position: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Bio</label>
              <textarea
                value={profileForm.bio}
                onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-gray-100"
                placeholder="Tell us about yourself..."
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit" loading={updatingProfile}>
                Update Profile
              </Button>
            </div>
          </form>
        </div>
      )}

      {activeTab === "security" && (
        <div className="card p-6">
          <form onSubmit={handlePasswordSubmit} className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Change Password</h3>
            <Input
              label="Current Password"
              type="password"
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
              required
            />
            <Input
              label="New Password"
              type="password"
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
              required
            />
            <Input
              label="Confirm New Password"
              type="password"
              value={passwordForm.confirmPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
              required
            />
            <div className="flex justify-end">
              <Button type="submit" loading={changingPassword}>
                Change Password
              </Button>
            </div>
          </form>
        </div>
      )}

      {activeTab === "preferences" && (
        <div className="card p-6">
          <form onSubmit={handlePreferencesSubmit} className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Preferences</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Select
                label="Theme"
                value={preferencesForm.theme}
                onChange={(e) => setPreferencesForm({ ...preferencesForm, theme: e.target.value })}
                options={[
                  { value: "light", label: "Light" },
                  { value: "dark", label: "Dark" },
                  { value: "system", label: "System" },
                ]}
              />
              <Select
                label="Language"
                value={preferencesForm.language}
                onChange={(e) => setPreferencesForm({ ...preferencesForm, language: e.target.value })}
                options={[
                  { value: "en", label: "English" },
                  { value: "es", label: "Spanish" },
                  { value: "fr", label: "French" },
                ]}
              />
            </div>
            <div className="space-y-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="notifications"
                  checked={preferencesForm.notifications}
                  onChange={(e) => setPreferencesForm({ ...preferencesForm, notifications: e.target.checked })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="notifications" className="ml-2 block text-sm text-gray-900 dark:text-gray-100">
                  Enable push notifications
                </label>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="emailNotifications"
                  checked={preferencesForm.emailNotifications}
                  onChange={(e) => setPreferencesForm({ ...preferencesForm, emailNotifications: e.target.checked })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="emailNotifications" className="ml-2 block text-sm text-gray-900 dark:text-gray-100">
                  Enable email notifications
                </label>
              </div>
            </div>
            <div className="flex justify-end">
              <Button type="submit" loading={updatingPreferences}>
                Save Preferences
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default Profile
