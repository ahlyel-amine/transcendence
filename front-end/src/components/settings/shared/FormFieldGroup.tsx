import React from "react"
import { FormField } from "./FormFields"

interface FormFieldGroupProps {
  formData: {
    firstName: string
    lastName: string
    displayName: string
  }
  onChange: (field: string, value: string) => void
  errors?: {
    firstName?: string
    lastName?: string
    displayName?: string
  }
}

export const FormFieldGroup: React.FC<FormFieldGroupProps> = ({ 
  formData, 
  onChange,
  errors = {} 
}) => {
  return (
    <>
      <FormField
        label="First name"
        value={formData.firstName}
        onChange={(e) => onChange("firstName", e.target.value)}
        error={errors.firstName}
      />
      <FormField
        label="Last name"
        value={formData.lastName}
        onChange={(e) => onChange("lastName", e.target.value)}
        error={errors.lastName}
      />
      <FormField
        label="Display name"
        value={formData.displayName}
        onChange={(e) => onChange("displayName", e.target.value)}
        error={errors.displayName}
      />
    </>
  )
}