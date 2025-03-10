"use client"

import type React from "react"
import { useState } from "react"
import Image from "next/image"
import { CupIcon } from "@/components/icons/Icons"
import { Card } from "@/components/shared/Card"
import Avatar from "@/components/shared/Avatar"
import Button from "@/components/buttons/Button"
import ProfileSettingsForm from "@/components/settings/forms/ProfileForm"

function ProfileSettings() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    displayName: "",
    Avatar: null as File | null
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log("Form submitted:", formData)
  }

  return (
    <ProfileSettingsForm />
  )
}
export default ProfileSettings
