"use client";
import React, { useState, useRef, useEffect } from "react";
import SaveButton from "@/components/settings/shared/SaveButton";
import { use2FA } from "@/store/twoFactorAuthStore";
import { showErrorToast, showSuccessToast } from "@/app/utils/actions/toastActions";
import { useProfile } from "@/store/profileStore";
import { useRouter } from "next/navigation";

interface TwoFAVerificationFormProps {
  user: string;
}

function TwoFAVerificationForm({ user }: TwoFAVerificationFormProps) {
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const { verify2FACode } = use2FA();
  const {userProfile} = useProfile();
  const router = useRouter();

  useEffect(() => {
    inputRefs.current = inputRefs.current.slice(0, 6);
  }, []);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newCode = [...code];
    newCode[index] = value.slice(0, 1);
    setCode(newCode);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async () => {
    const completeCode = code.join("");
    const result = await verify2FACode(completeCode, user);
    if (result.success) {
      showSuccessToast("2FA verification successful!");
      router.push("/pimpon/profiles/me");
    } else {
      showErrorToast("2FA verification failed: " + result.error);
    }
  };

  return (
    <div className="flex justify-center items-center p-4">
      <div className="flex flex-col overflow-hidden p-6 ">
        <h1 className="text-2xl font-bold text-center text-white">
          Two-Factor Authentication
        </h1>
        <p className="text-center text-white text-opacity-80 mb-6">
          Enter the 6-digit code from your authenticator app to verify your
          identity.
        </p>
        <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-6">
          <div className="flex flex-col space-y-4">
            <div className="flex justify-center space-x-2"> 
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <React.Fragment key={index}>
                  <input
                    ref={(el) => {
                      inputRefs.current[index] = el;
                      return undefined;
                    }}
                    type="text"
                    inputMode="numeric"
                    value={code[index]}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    className="w-12 h-14 text-center text-xl font-semibold 
                            bg-zinc-700 bg-opacity-20 border border-white border-opacity-20 
                            text-white focus:outline-none focus:border-orange focus:ring-1 focus:ring-green"
                    maxLength={1}
                    required
                    aria-label={`Digit ${index + 1}`}
                  />
                  {index === 2 && (
                    <span className="flex items-center text-white text-opacity-80">:</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
          <div className="flex justify-center">
            <SaveButton
              text="Verify Code"
              className="w-1/2 mx-auto bg-green hover:bg-green-600"
              onClick={handleSubmit}
              disable={code.some((digit) => digit === "")}
            />
          </div>
        </form>
        <p className="text-center text-white text-opacity-80 text-sm">
          Can't access your authenticator app?{" "}
          <span
            className="text-green hover:underline"
          >
            you can Use a backup code
          </span>
        </p>
      </div>
    </div>
  );
}

export default TwoFAVerificationForm;