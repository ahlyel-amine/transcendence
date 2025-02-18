"use client"

import type React from "react"

import { useState } from "react"

 function PasswordForm() {
  const [formData, setFormData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log("Password change submitted:", formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-6">
        <div className="space-y-2">
          <label className="font-pixel text-sm text-white">Old password</label>
          <input
            type="password"
            value={formData.oldPassword}
            onChange={(e) => setFormData((prev) => ({ ...prev, oldPassword: e.target.value }))}
            className="w-full h-12 bg-[#e6ecf0] px-4 font-pixel text-sm text-[#282828] focus:outline-none"
          />
        </div>

        <div className="space-y-2">
          <label className="font-pixel text-sm text-white">New password</label>
          <input
            type="password"
            value={formData.newPassword}
            onChange={(e) => setFormData((prev) => ({ ...prev, newPassword: e.target.value }))}
            className="w-full h-12 bg-[#e6ecf0] px-4 font-pixel text-sm text-[#282828] focus:outline-none"
          />
        </div>

        <div className="space-y-2">
          <label className="font-pixel text-sm text-white">Confirm new password</label>
          <input
            type="password"
            value={formData.confirmPassword}
            onChange={(e) => setFormData((prev) => ({ ...prev, confirmPassword: e.target.value }))}
            className="w-full h-12 bg-[#e6ecf0] px-4 font-pixel text-sm text-[#282828] focus:outline-none"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="bg-[#73b06f] px-8 py-2 font-pixel text-sm text-white hover:opacity-90 transition-opacity"
        >
          Change Password
        </button>
      </div>
    </form>
  )
}

export default PasswordForm