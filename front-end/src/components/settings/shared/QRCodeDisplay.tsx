import React, { useState } from "react";
import Image from "next/image";

interface QRCodeDisplayProps {
  qrCode: string | null;
  onVerify: (code: string) => Promise<{ success: boolean; error?: string }>;
}

export default function QRCodeDisplay({ qrCode, onVerify }: QRCodeDisplayProps) {
  const [verificationCode, setVerificationCode] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleCodeChange = (index: number, value: string) => {
    if (value.length <= 1) {
      const newCode = [...verificationCode];
      newCode[index] = value;
      setVerificationCode(newCode);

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

  const handleSubmit = async () => {
    const code = verificationCode.join("");
    if (code.length !== 6) {
      setError("Please enter a valid 6-digit code.");
      return;
    }

    setIsLoading(true);
    setError(""); 

    const verificationResult = await onVerify(code);
    if (verificationResult.success) {
      setError(""); 
    } else {
      setError(verificationResult.error || "Failed to verify 2FA code.");
      setVerificationCode(["", "", "", "", "", ""]);
    }

    setIsLoading(false);
  };

  return (
    <>
      <h2 className="text-xl text-white">Scan code using the 2FA app</h2>
      <div className="flex justify-center">
        <div className="bg-white p-4 w-48 h-48">
          {qrCode ? (
            <Image
              src={`data:image/png;base64,${qrCode}`}
              alt="2FA QR Code"
              width={160}
              height={160}
              className="w-full h-full"
            />
          ) : (
            <p className="text-center text-gray">Loading QR code...</p>
          )}
        </div>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-6 gap-2 sm:gap-4 max-w-[360px] mx-auto">
          {isLoading ? (
            <div className="col-span-6 flex justify-center">
              <div className="w-8 h-8 border-4 border-blue border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            verificationCode.map((digit, index) => (
              <input
                key={index}
                id={`2fa-code-${index}`}
                type="text"
                maxLength={1}
                inputMode="numeric"
                value={digit}
                onChange={(e) => handleCodeChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className="w-full h-12 bg-white text-center text-background focus:outline-none"
                disabled={isLoading}
              />
            ))
          )}
        </div>

        {error && <p className="text-red text-sm text-center">{error}</p>}
      </div>

      <button
        onClick={handleSubmit}
        className="bg-green text-white px-4 py-2 rounded-md hover:bg-blue disabled:bg-gray disabled:cursor-not-allowed"
        disabled={isLoading}
      >
        {isLoading ? "Verifying..." : "Verify 2FA"}
      </button>
    </>
  );
}