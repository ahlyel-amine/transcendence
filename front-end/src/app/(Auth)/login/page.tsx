"use client";
import React, { useEffect, useState } from "react";
import "../auth.css";
import Image from "next/image";
import OAuthButton from "../../../components/buttons/oauthButton";
import Button from "../../../components/buttons/Button";
import InputField from "../../../components/Form/inputFields";
import { useRouter } from "next/navigation";
import { handleLogin } from "../../actions/authActions";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleRegisterRedirect = () => {
    router.push("/register");
  };

  const handleSignIn = () => {
    handleLogin(username, password, router)
      .then(() => {
        router.push("/dashboard/home");
      })
      .catch((error) => {
        console.error("Login error:", error);
      });
  };

  return (
    <div className="h-screen flex flex-col md:flex-row">
      {/* Left Section for the form */}
      <div className="w-full md:w-2/5 flex flex-col justify-center items-center p-6 space-y-6">
        {/* Logo */}
        <div className="mb-12">
          <Image
            src="/images/Logo.svg"
            alt="Logo"
            width={100}
            height={100}
            className="mx-auto"
          />
        </div>

        {/* Form Inputs */}
        <div className="w-full max-w-xs space-y-3">
          <InputField
            className="mb-2"
            id="username"
            type="text"
            placeholder="Username"
            value={username}
            onInput={(e: React.ChangeEvent<HTMLInputElement>) => setUsername(e.target.value)}
          />

          <InputField
            className="mb-4"
            id="password"
            type="password"
            placeholder="Password"
            value={password}
            onInput={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
          />

          <a href="#" className="block text-sm text-orange hover:underline">
            Forgot Password?
          </a>
        </div>

        {/* Sign-in Button */}
        <Button
          name="Sign in"
          className="bg-orange text-white border-yellow hover:bg-orange"
          onClick={handleSignIn}
          showSpinner={true}
        />

        {/* OAuth buttons */}
        <div className="flex w-full max-w-xs justify-between space-x-4">
          <OAuthButton name="42" className="bg-yellow" />
          <OAuthButton name="google" className="bg-white" />
          <OAuthButton name="github" className="bg-foreground" />
        </div>

        {/* Register Button */}
        <Button
          name="Register"
          className="bg-green border-yellow hover:bg-green"
          onClick={handleRegisterRedirect}
        />
      </div>

      {/* Pixelated Divider */}
      <div className="md:w-[10vw] hidden md:flex items-center absolute md:left-[26vw] 2xl:left-[30vw] justify-center pixelart-to-css"></div>

      {/* Right Section with Full-Height Background Image */}
      <div className="w-full md:w-9/12 bg-yellow h-full items-center justify-center hidden md:flex">
        <div
          className="w-full h-full bg-contain bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/images/auth/login.svg')" }}
        >
          <h1 className="text-background text-[120px] font-pixelify absolute bottom-10 right-11">
            LOGIN
          </h1>
        </div>
      </div>
    </div>
  );
}
