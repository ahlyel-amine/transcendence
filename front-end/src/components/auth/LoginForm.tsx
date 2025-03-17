"use client";

import React, { useState } from "react";
import AuthButton from "@/components/buttons/AuthButton";
import {useRouter } from "next/navigation";
import { showErrorToast, showSuccessToast } from "@/app/utils/actions/toastActions";
import InputField from "./input/inputFields";
import Link from "next/link";
import { useAuth } from "@/store/authStore";


export default function LoginForm() {
  const { login } = useAuth();
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");
  const [emailOrUsernameError, setEmailOrUsernameError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    setEmailOrUsernameError("");
    setPasswordError("");
    
    try {
      const result = await login(emailOrUsername, password);
      if (result?.success) {      
          showSuccessToast('Login successful');
          router.push("/");
        }
        else if (result?.errors) {
        result.errors.forEach((error: any) => {
          if (error.field === "emailOrUsername") {
            setEmailOrUsernameError(error.message);
          } else if (error.field === "password") {
            setPasswordError(error.message);
          }
        });
      } else if (result?.error) {
        showErrorToast(result.error);
      }
    } catch (error) {
      showErrorToast("An unexpected error occurred here");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-xs space-y-3 justify-center items-center">
      <InputField
        id="emailOrUsername"
        type="text"
        placeholder="Email or Username"
        value={emailOrUsername}
        onInput={(e: React.ChangeEvent<HTMLInputElement>) => setEmailOrUsername(e.target.value)}
        error={emailOrUsernameError}
      />
      <InputField
        id="password"
        type="password"
        placeholder="Password"
        value={password}
        onInput={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
        error={passwordError}
      />
      <Link href="/reset-password" className="block text-sm text-orange hover:underline">
        Forgot Password?
      </Link>
      <AuthButton
        label={isSubmitting ? "Signing in..." : "Sign in"}
        className="bg-orange border-foreground hover:bg-orange"
        type="submit"
      />
      
      {/* Register Link Button */}
      <div className="text-center">
        <span className="text-sm text-gray-600">Don't have an account? </span>
        <Link href="/register" className="text-sm text-orange hover:underline">
          Register
        </Link>
      </div>
    </form>
  );
}