"use client"

import React, { useState } from "react"
import Image from "next/image"
import { FooterButtons } from "@/components/settings/shared/FooterButtons"
import { Card } from "@/components/shared/Card";

export function TwoFactorSetup() {
  const [verificationCode, setVerificationCode] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [isEdited, setIsEdited] = useState(false); // Track if the form is edited

  const handleCodeChange = (index: number, value: string) => {
    if (value.length <= 1) {
      const newCode = [...verificationCode];
      newCode[index] = value;
      setVerificationCode(newCode);
      setIsEdited(true); // Set edited state when a field changes

      // Auto-focus next input
      if (value && index < 5) {
        const nextInput = document.getElementById(`2fa-code-${index + 1}`);
        nextInput?.focus();
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !verificationCode[index] && index > 0) {
      const prevInput = document.getElementById(`2fa-code-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleSubmit = () => {
    const code = verificationCode.join("");
    if (code.length !== 6) {
      setError("Please enter a valid 6-digit code.");
      return;
    }

    console.log("2FA code submitted:", code);
    setError("");
    setIsEdited(false); // Reset edited state after submission
  };

  const handleCancel = () => {
    setVerificationCode(["", "", "", "", "", ""]);
    setIsEdited(false); // Reset edited state
  };

  return (
    <>
      <Card className=" w-full space-y-4 flex flex-col h-[68vh] items-center  justify-center  gap-8  bg-zinc-500 bg-opacity-10 border-black border-opacity-20 shadow-[0px_4px_0px_rgba(255,255,255,0.2)]">
        <h2 className="text-sm text-white">Scan code using the 2FA app</h2>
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
              className="w-full h-12 bg-white  text-center text-[#282828] focus:outline-none"
            />
          ))}
        </div>

        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
      </div>
      </Card>
        {/* Footer Buttons */}
        <FooterButtons
          isEdited={isEdited}
          onCancel={handleCancel}
          onSubmit={handleSubmit}
          textSave="Register 2FA"
        />
    </>
  );
}