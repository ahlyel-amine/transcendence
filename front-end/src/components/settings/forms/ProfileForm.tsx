"use client"

import React, { useState, useEffect, use } from "react"
import { Card } from "@/components/shared/Card"
import { AvatarEditor } from "@/components/settings/shared/AvatarEditor"
import { FooterButtons } from "@/components/settings/shared/FooterButtons"
import { useProfile } from "@/store/profileStore"
import UserProfile from "@/types/UserProfile"
import { FormFieldGroup } from "../shared/FormFieldGroup"
import { showSuccessToast } from "@/app/utils/actions/toastActions"

interface ProfileUpdate {
  display_name?: string;
  avatar?: string;
  firstName?: string;
  lastName?: string;
}

const getProfileUpdates = (
  formData: FormType,
  userProfile: UserProfile | null
): ProfileUpdate => {
  const profileUpdate: ProfileUpdate = {}

  if (formData.displayName !== userProfile?.display_name && formData.displayName !== "") {
    profileUpdate.display_name = formData.displayName
  }

  if (formData.firstName !== userProfile?.username && formData.firstName !== "") {
    profileUpdate.firstName = formData.firstName
  }

  if (formData.lastName !== userProfile?.username && formData.lastName !== "") {
    profileUpdate.lastName = formData.lastName
  }

  return profileUpdate
}

type FormType = {
  firstName: string
  lastName: string
  displayName: string
  avatar: File | string | null
}


export const ProfileSettingsForm: React.FC = () => {
  const { userProfile, updateUserProfile, uploadAvatar,fetchUserProfile} = useProfile()
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [formData, setFormData] = useState<FormType>({
    firstName: "",
    lastName: "",
    displayName: "",
    avatar: null,
  })
  const [error, setError] = useState<string | null>(null)
  const [formErrors, setFormErrors] = useState({
    firstName: "",
    lastName: "",
    displayName: "",
    avatar: "",
  })
  const [isEdited, setIsEdited] = useState(false)
  const [loading, setLoading] = useState(true)

  // Fetch user profile when component mounts
  useEffect(() => {
    if (userProfile) {
      setFormData({
        firstName: userProfile.username || "",
        lastName: userProfile.username || "",
        displayName: userProfile.display_name || "",
        avatar: userProfile.avatar || null,
      })
      setLoading(false)
    }
  }, [userProfile])

  // Check if the form has been edited
  useEffect(() => {
    if (!loading && userProfile) {
      const isFormEdited =
        formData.displayName !== userProfile.display_name ||
        formData.avatar !== userProfile.avatar  ||
        formData.firstName !== userProfile.username ||
        formData.lastName !== userProfile.username
      setIsEdited(isFormEdited)
    }
  }, [formData, userProfile, loading])

  // Validate form fields
  const validateForm = () => {
    const errors = {
      firstName: "",
      lastName: "",
      displayName: "",
      avatar: "",
    }
    let isValid = true

    if (!formData.firstName.trim()) {
      errors.firstName = "First name is required"
      isValid = false
    }

    if (!formData.lastName.trim()) {
      errors.lastName = "Last name is required"
      isValid = false
    }

    if (!formData.displayName.trim()) {
      errors.displayName = "Display name is required"
      isValid = false
    } else if (formData.displayName.length < 3) {
      errors.displayName = "Display name must be at least 3 characters"
      isValid = false
    }

    // Avatar validation - only check if an avatar is provided
    if (formData.avatar instanceof File) {
      const maxSize = 5 * 1024 * 1024; // 5MB
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
      
      if (formData.avatar.size > maxSize) {
        errors.avatar = "Avatar image must be less than 5MB";
        isValid = false;
      }
      
      if (!allowedTypes.includes(formData.avatar.type)) {
        errors.avatar = "Avatar must be a JPEG, PNG or GIF image";
        isValid = false;
      }
    }

    setFormErrors(errors)
    return isValid
  }

  // Handle form submission
  const handleSubmit = async () => {
    if (!validateForm()) {
      return
    }
  
    try {
      setError(null);
      let success = true;
      
      // Handle avatar upload first if there is one
      if (formData.avatar instanceof File) {
        const avatarResult = await uploadAvatar(formData.avatar);
        if (!avatarResult.success) {
          setFormErrors(prev => ({ 
            ...prev, 
            avatar: typeof avatarResult.error === 'string' ? avatarResult.error : "Failed to upload avatar" 
          }));
          success = false;
        }
      }
      
      // Use getProfileUpdates to prepare profile updates
      const profileUpdate = getProfileUpdates(formData, userProfile);
      
      // Only update profile if there are changes and avatar upload was successful (or no avatar uploaded)
      if (success && Object.keys(profileUpdate).length > 0) {
        const profileResult = await updateUserProfile(profileUpdate);
        
        if (!profileResult.success) {
          // Handle server-side validation errors
          setFormErrors({
            firstName: profileResult.error?.firstName?.[0] || "",
            lastName: profileResult.error?.lastName?.[0] || "",
            displayName: profileResult.error?.display_name?.[0] || "",
            avatar: formErrors.avatar // Preserve any avatar errors
          });
          success = false;
        }
      }
      
      if (success) {
        showSuccessToast("Profile updated successfully");
        setIsEdited(false);
        // Clear all errors on successful update
        setFormErrors({
          firstName: "",
          lastName: "",
          displayName: "",
          avatar: ""
        });
      }
    } catch (error) {
      console.error("Failed to update profile:", error);
      setError("Failed to update profile. Please try again later.");
    }
  }

  // Handle form cancellation
  const handleCancel = () => {
    if (userProfile) {
      setFormData({
        firstName: userProfile.username || "",
        lastName: userProfile.username || "",
        displayName: userProfile.display_name || "",
        avatar: userProfile.avatar || null,
      })
      setPreviewUrl(userProfile.avatar || null)
    }
    setError(null)
    setFormErrors({
      firstName: "",
      lastName: "",
      displayName: "",
      avatar: ""
    })
    setIsEdited(false)
  }

  if (loading) {
    return <div className="text-center py-10">Loading profile...</div>
  }

  return (
    <form
      className="flex overflow-hidden flex-col flex-1 shrink justify-center px-16 py-16 text-4xl basis-0 max-md:px-5 max-md:max-w-full"
      encType="multipart/form-data"
    >
      <div className="flex flex-col h-[68vh] w-full md:flex-row gap-8">
        {/* Form Fields */}
        <Card className="w-[50%] flex-col flex items-center justify-center space-y-6 bg-zinc-500 bg-opacity-10 border-black border-opacity-20 shadow-[0px_4px_0px_rgba(255,255,255,0.2)]">
          <FormFieldGroup
            formData={formData}
            onChange={(field, value) => setFormData((prev) => ({ ...prev, [field]: value }))}
            errors={{
              firstName: formErrors.firstName,
              lastName: formErrors.lastName,
              displayName: formErrors.displayName
            }}
          />
        </Card>

        {/* Avatar Section */}
        <div className="flex flex-col justify-center min-w-60 w-[719px] max-md:max-w-full">
          <AvatarEditor
            setAvatar={(newAvatar) => {
              setFormData((prev) => ({ ...prev, avatar: newAvatar }));
              // Clear avatar error when a new avatar is selected
              if (formErrors.avatar) {
                setFormErrors(prev => ({ ...prev, avatar: "" }));
              }
            }}
            error={formErrors.avatar || error}
            setError={(newError) => {
              if (newError) {
                setFormErrors(prev => ({ ...prev, avatar: newError }));
              } else {
                setFormErrors(prev => ({ ...prev, avatar: "" }));
              }
            }}
            currentAvatarUrl={userProfile?.avatar}
            previewUrl={previewUrl}
            setPreviewUrl={setPreviewUrl}
          />
          <FooterButtons
            isEdited={isEdited}
            onCancel={handleCancel}
            onSubmit={handleSubmit}
          />
        </div>
      </div>
    </form>
  )
}

export default ProfileSettingsForm