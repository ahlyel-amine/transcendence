"use client"

import type React from "react"

interface ButtonCardProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ComponentType<{ className?: string }>
  size?: "sm" | "md" | "lg"
  className?: string
}

export function ButtonCard({ icon: Icon, size = "md", className, ...props }: ButtonCardProps) {
  return (
    <button
      className={`box-drop-shadow-top flex items-center pb-2 disabled:bg-gray justify-center  transition-colors hover:bg-wine${
        size === "sm" ? "h-8 w-8" : size === "md" ? "h-12 w-12" : "h-16 w-16"
      } ${className || ""}`}
      {...props}
    >
      <Icon
        className={`text-white flex justify-center items-center ${
          size === "sm" ? "h-4 w-4" : size === "md" ? "h-6 w-6" : "h-8 w-8"
        }`}
      />
    </button>
  )
}