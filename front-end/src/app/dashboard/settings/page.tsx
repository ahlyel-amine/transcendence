"use client"

import type React from "react"

import { useState } from "react"
import Image from "next/image"
import { CupIcon } from "@/components/icons/Icons"

function ProfileSettingsForm() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    displayName: "",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log("Form submitted:", formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-[1fr_300px]">
        {/* Form Fields */}
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="font-pixel text-sm text-white">First name</label>
            <input
              type="text"
              value={formData.firstName}
              onChange={(e) => setFormData((prev) => ({ ...prev, firstName: e.target.value }))}
              className="w-full h-12 bg-[#e6ecf0] px-4 font-pixel text-sm text-[#282828] focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="font-pixel text-sm text-white">Last name</label>
            <input
              type="text"
              value={formData.lastName}
              onChange={(e) => setFormData((prev) => ({ ...prev, lastName: e.target.value }))}
              className="w-full h-12 bg-[#e6ecf0] px-4 font-pixel text-sm text-[#282828] focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="font-pixel text-sm text-white">Display name</label>
            <input
              type="text"
              value={formData.displayName}
              onChange={(e) => setFormData((prev) => ({ ...prev, displayName: e.target.value }))}
              className="w-full h-12 bg-[#e6ecf0] px-4 font-pixel text-sm text-[#282828] focus:outline-none"
            />
          </div>
        </div>

        {/* Avatar Section */}
        <div className="space-y-4">
          <h2 className="font-pixel text-sm text-white">Change Avatar</h2>
          <div className="relative aspect-square w-full bg-[#373335] p-2 border-2 border-[#58406b]">
            <Image
              src="/images/avatar.svg"
              alt="Avatar"
              width={300}
              height={300}
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              className="absolute bottom-4 right-4 bg-[#58406b] p-2 hover:bg-[#73b06f] transition-colors"
              onClick={() => {
                /* Handle avatar change */
              }}
            >
              <CupIcon className="w-6 h-6 text-white" />
            </button>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end pt-6">
        <button
          type="submit"
          className="bg-[#73b06f] px-8 py-2 font-pixel text-sm text-white hover:opacity-90 transition-opacity"
        >
          Save
        </button>
      </div>
    </form>
  )
}

export default ProfileSettingsForm