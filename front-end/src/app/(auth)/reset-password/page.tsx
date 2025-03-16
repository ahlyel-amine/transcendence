"use client";
import React, { useState } from "react";
import InputField from "../../../components/auth/input/inputFields";
import Button from "../../../components/buttons/Button";
import { useAuth } from "@/store/authStore";
import { showSuccessToast } from "@/app/utils/actions/toastActions";
import { useRouter } from "next/navigation";
import Link from "next/link";

const ResetPassword = () => {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { resetPasswordEmail, resetPassword } = useAuth();
  const router = useRouter();

  const handleEmailSubmit = async (email: string) => {
    setLoading(true);
    setError("");
    try {
      const data = await resetPasswordEmail(email);
      if (data.success) {
        console.log("email", email);
        setStep(1);
      } else {
        setError("please check your email and try again");
      }
    } catch (error) {
      console.error("Failed to send reset email:", error);
      setError("Failed to send reset email. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (newPassword !== confirmPassword) {
      setError("Passwords don't match!");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await resetPassword(
        email,
        token,
        newPassword,
        confirmPassword
      );
      if (data.success) {
        showSuccessToast("Password reset successful!");
        router.push("/login");
      } else {
        const errorMessage = data.errors
        setError(errorMessage);
      }
    } catch (error) {
      console.error("Failed to reset password:", error);
      setError("Failed to reset password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center p-4">
      {/* Main Container */}
      <div className="flex flex-col w-full max-w-md">
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-6">
          Reset Your Password
        </h1>
        <div className="space-y-6 flex flex-col items-center">
          {error && <p className="text-red text-center">{error}</p>}
          {step === 0 && (
            <>
              <p className="text-center text-gray ">
                Enter your email address and we'll send you a reset token.
              </p>
              <InputField
                id="email"
                type="email"
                placeholder="Email"
                value={email}
                onInput={(e) => setEmail(e.target.value)}
                className="w-full"
              />
              <Button
                name="Send Reset Token"
                className="w-full p-3 bg-orange text-white hover:bg-orange  transition-all duration-150"
                onClick={() => handleEmailSubmit(email)}
                showSpinner={loading}
              />
              <Link href="/login" className="text-green hover:text-blue mt-3 text-sm">
                Back to login
              </Link>
            </>
          )}
          {step === 1 && (
            <>
              <p className="text-center text-gray  mb-4">
                Enter the token sent to your email and choose a new password.
              </p>
              <InputField
                id="token"
                type="text"
                placeholder="Token"
                value={token}
                onInput={(e) => setToken(e.target.value)}
                className="w-full"
              />
              <InputField
                id="newPassword"
                type="password"
                placeholder="New Password"
                value={newPassword}
                onInput={(e) => setNewPassword(e.target.value)}
                className="w-full"
              />
              <InputField
                id="confirmPassword"
                type="password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onInput={(e) => setConfirmPassword(e.target.value)}
                className="w-full"
              />
              <Button
                name="Reset Password"
                className="w-full p-3 bg-green text-white hover:bg-green  transition-all duration-150"
                onClick={handleResetPassword}
                showSpinner={loading}
              />
              <button
                className="w-full mt-2 text-gray hover:text-gray text-center"
                onClick={() => setStep(0)}
              >
                Back to email input
              </button>
              <Link href="/login" className="text-green hover:text-blue mt-3 text-sm">
                Back to login
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
