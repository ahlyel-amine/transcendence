"use client"

import React, { useState } from "react"
import { FooterButtons } from "@/components/settings/shared/FooterButtons"
import { Card } from "@/components/shared/Card"
import { useAuth } from "@/store/authStore"
import { showSuccessToast } from "@/app/utils/actions/toastActions"

function PasswordForm() {
  const [formData, setFormData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  })

  const [errors, setErrors] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  })

  const [isEdited, setIsEdited] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [apiError, setApiError] = useState("")
  const { changePassword } = useAuth();
  const validateForm = () => {
    const newErrors = {
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    }
    let isValid = true

    if (!formData.oldPassword.trim()) {
      newErrors.oldPassword = "Old password is required"
      isValid = false
    }

    if (!formData.newPassword.trim()) {
      newErrors.newPassword = "New password is required"
      isValid = false
    } else if (formData.newPassword.length < 8) {
      newErrors.newPassword = "Password must be at least 8 characters"
      isValid = false
    }

    if (formData.confirmPassword !== formData.newPassword) {
      newErrors.confirmPassword = "Passwords do not match"
      isValid = false
    }

    setErrors(newErrors)
    return isValid
  }

  const handleSubmit = async () => {
    if (!validateForm()) {
      return
    }

    setIsLoading(true)
    setApiError("")

    try {
      const result = await changePassword(
        formData.oldPassword,
        formData.newPassword,
        formData.confirmPassword
      )

      if (result.success) {
        showSuccessToast("Password changed successfully")
        setIsEdited(false)
        setFormData({
          oldPassword: "",
          newPassword: "",
          confirmPassword: "",
        })
      } else {
        setApiError(result.error || "Failed to change password")
      }
    } catch (error) {
      console.error("Change password error:", error)
      setApiError("Failed to change password")
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setIsEdited(true)
  }

  const handleCancel = () => {
    setFormData({
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    })
    setIsEdited(false)
    setApiError("")
  }

  return (
    <>
      <Card className="w-full flex flex-col h-[68vh] p-8 justify-center bg-zinc-500 bg-opacity-10 border-black border-opacity-20 shadow-[0px_4px_0px_rgba(255,255,255,0.2)]">
        {/* Old Password */}
        {isLoading ? <p className="mx-auto text-white text-xl">Loading...</p>
        : (
          <>
            <div className="space-y-2 mb-4">
              <label className="text-2xl text-white">Old password</label>
              <input
                type="password"
                name="oldPassword"
                value={formData.oldPassword}
                onChange={handleChange}
                className="w-full h-14 bg-white px-4 text-xl text-background focus:outline-none"
              />
              {errors.oldPassword && (
                <p className="text-red text-sm">{errors.oldPassword}</p>
              )}
            </div>

            {/* New Password */}
        <div className="space-y-2 mb-4">
          <label className="text-2xl text-white">New password</label>
          <input
            type="password"
            name="newPassword"
            value={formData.newPassword}
            onChange={handleChange}
            className="w-full h-14 bg-white px-4 text-xl text-background focus:outline-none"
          />
          {errors.newPassword && (
            <p className="text-red text-sm">{errors.newPassword}</p>
          )}
        </div>

        {/* Confirm New Password */}
        <div className="space-y-2 mb-4">
          <label className="text-2xl text-white">Confirm new password</label>
          <input
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            className="w-full h-14 bg-white px-4 text-xl text-background focus:outline-none"
          />
          {errors.confirmPassword && (
            <p className="text-red text-sm">{errors.confirmPassword}</p>
          )}
        </div>
    {/* API Error Message */}
    {apiError && <p className="text-red text-sm">{apiError}</p>}
  </>
)}
{/* End of Form */}
      </Card>
      {/* Footer Buttons */}
      <FooterButtons
        isEdited={isEdited}
        onCancel={handleCancel}
        onSubmit={handleSubmit}
        textSave="Change Password"
        SaveclassName=""
        issubmit={isLoading}
      />
    </>
  )
}

export default PasswordForm