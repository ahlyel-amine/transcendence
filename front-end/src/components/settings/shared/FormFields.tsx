import React from "react"

interface FormFieldProps {
  label: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  type?: string
  error?: string
}

export const FormField: React.FC<FormFieldProps> = ({ 
  label, 
  value, 
  onChange, 
  type = "text",
  error 
}) => {
  return (
    <div className="space-y-2 p-4 w-full ">
      <label className="block font-medium text-white text-xl">{label}</label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        className={`w-full text-black h-12 bg-white px-4 text-xl focus:outline-none ${error ? 'border-2 border-red-500' : ''}`}
      />
      {error && <p className="text-red text-sm mt-1">{error}</p>}
    </div>
  )
}