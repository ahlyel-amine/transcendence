"use client";

import React, { useState } from "react";
import AuthButton from "@/components/buttons/AuthButton";
import { redirect } from "next/navigation";
import { showErrorToast, showSuccessToast } from "@/app/utils/actions/toastActions";
import InputField from "./input/inputFields";
import Link from "next/link";
import { useAuth } from "@/store/authStore";

export default function RegisterForm() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [password2Error, setPassword2Error] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {register} = useAuth(); 
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
  
    // Reset errors
    setUsernameError("");
    setEmailError("");
    setPasswordError("");
    setPassword2Error("");
  
    try {
      const result = await register(username, email, password, password2);
      console.log("results in:", result);
      if (result?.success) {
        showSuccessToast(result.message);
        redirect("/login");
      } else if (result?.errors) {
        result.errors.forEach((error: any) => {
          switch (error.field) {
            case "username":
              setUsernameError(error.message);
              break;
            case "email":
              setEmailError(error.message);
              break;
            case "password":
              setPasswordError(error.message);
              break;
            case "password2":
              setPassword2Error(error.message);
              break;
            default:
              break;
          }
        });
      } else if (result?.error) {
        Object.entries(result.error).forEach(([field, messages]) => {
          if (Array.isArray(messages)) {
            messages.forEach((message) => {
              showErrorToast(`${field}: ${message}`);
            });
          } else {
            showErrorToast(`${field}: ${messages}`);
          }
        });
      }
    } catch (error) {
      showErrorToast("An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-xs space-y-3">
      <InputField
        id="username"
        type="text"
        placeholder="Username"
        value={username}
        onInput={(e: React.ChangeEvent<HTMLInputElement>) => setUsername(e.target.value)}
        error={usernameError}
      />
      <InputField
        id="email"
        type="email"
        placeholder="Email"
        value={email}
        onInput={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
        error={emailError}
      />
      <InputField
        id="password"
        type="password"
        placeholder="Password"
        value={password}
        onInput={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
        error={passwordError}
      />
      <InputField
        id="password2"
        type="password"
        placeholder="Confirm Password"
        value={password2}
        onInput={(e: React.ChangeEvent<HTMLInputElement>) => setPassword2(e.target.value)}
        error={password2Error}
      />
      <AuthButton
        label={isSubmitting ? "Registering..." : "Register"}
        className="bg-green text-white border-blue hover:bg-green"
        type="submit"
        disabled={isSubmitting}
      />
      <Link href="/login" className="flex items-center justify-center text-sm text-orange hover:underline">
        Already have an account? Login
      </Link>
    </form>
  );
}