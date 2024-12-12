"use client";
import React, { useEffect, useState } from "react";
import "../auth.css";
import Image from "next/image";
import OAuthButton from "../../../components/buttons/oauthButton";
import Button from "../../../components/buttons/Button";
import InputField from "../../../components/Form/inputFields";
import { useRouter } from "next/navigation";
import { handleLogin } from "../../actions/authActions";
import PaddleAnim from "../../../components/3dAnimations/PaddleAnim";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleSignIn = () => {
    handleLogin(username, password, router)
      .then(() => {
      })
      .catch((error) => {
        console.error("Login error:", error);
      });
  };

  return (
    <div className="flex h-screen w-screen flex-nowrap">
      {/* Left Section for the form */}
      <div className="w-[90%] md:w-[40%] flex flex-col justify-center items-center p-6 space-y-6">
        {/* Logo */}
        <div className="mb-12 justify-center items-center">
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

          <a href="#" className="block text-sm text-orange hover:underline"
             onClick={() => router.push('/resetpassword')}
          >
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
          onClick={() => router.push('/register')}
        />
      </div>


      {/* Right Section with Full-Height Background Image */}
      <div className="w-[20%] md:w-[60%] bg-yellow flex">
      {/* Pixelated Divider */}
      <div className="flag-pixel flex z-50 items-start justify-start"></div>
        <div
          className="md:flex hidden justify-center  md:flex-1"
        >
          <PaddleAnim className="w-full" />
          <h1 className="text-background text-[90px] lg:text-[120px] font-pixelify absolute bottom-10 right-11">
            LOGIN
          </h1>
        </div>
      </div>
    </div>
  );
}
