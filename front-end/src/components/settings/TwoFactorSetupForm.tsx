"use client"

import type React from "react"

import { useState } from "react"
import Image from "next/image"

export function TwoFactorSetup() {
  const [verificationCode, setVerificationCode] = useState(["", "", "", "", "", ""])

  const handleCodeChange = (index: number, value: string) => {
    if (value.length <= 1) {
      const newCode = [...verificationCode]
      newCode[index] = value
      setVerificationCode(newCode)

      // Auto-focus next input
      if (value && index < 5) {
        const nextInput = document.getElementById(`2fa-code-${index + 1}`)
        nextInput?.focus()
      }
    }
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !verificationCode[index] && index > 0) {
      const prevInput = document.getElementById(`2fa-code-${index - 1}`)
      prevInput?.focus()
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h2 className="font-pixel text-sm text-white">Scan code using the 2FA app</h2>
        <div className="flex justify-center">
          <div className="bg-white p-4 w-48 h-48">
            <Image
              src="/images/auth/qr.svg"
              alt="2FA QR Code"
              width={160}
              height={160}
              className="w-full h-full"
            />
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-6 gap-2 sm:gap-4 max-w-[360px] mx-auto">
          {verificationCode.map((digit, index) => (
            <input
              key={index}
              id={`2fa-code-${index}`}
              type="text"
              maxLength={1}
              value={digit}
              onChange={(e) => handleCodeChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              className="w-full h-12 bg-[#e6ecf0] font-pixel text-center text-[#282828] focus:outline-none"
            />
          ))}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            className="bg-[#73b06f] px-8 py-2 font-pixel text-sm text-white hover:opacity-90 transition-opacity"
          >
            Register 2FA
          </button>
        </div>
      </div>
    </div>
  )
}

