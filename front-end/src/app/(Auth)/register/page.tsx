"use client";
import React, { useState } from "react";
import { useRouter } from 'next/navigation';
import "../auth.css";
import Image from "next/image";
import OAuthButton from "../../../components/buttons/oauthButton";
import Button from "../../../components/buttons/Button";
import InputField from "../../../components/Form/inputFields";
import { handleRegister } from "../../actions/authActions";
import PaddleAnim from "@/components/3dAnimations/PaddleAnim";

export default function RegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");

  const handleSubmit = () => {
    handleRegister(router, username, email, password, password2);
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
            className="mb-2"
            id="email"
            type="email"
            placeholder="Email"
            value={email}
            onInput={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
          />

          <InputField
            className="mb-2"
            id="password"
            type="password"
            placeholder="Password"
            value={password}
            onInput={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
          />

          <InputField
            className="mb-4"
            id="password2"
            type="password"
            placeholder="Confirm Password"
            value={password2}
            onInput={(e: React.ChangeEvent<HTMLInputElement>) => setPassword2(e.target.value)}
          />
        </div>

        {/* Register Button */}
        <Button
          name="Register"
          className="bg-green text-white border-yellow hover:bg-green"
          onClick={handleSubmit}
          showSpinner={true}
        />

        {/* OAuth buttons */}
        <div className="flex w-full max-w-xs justify-between space-x-4">
          <OAuthButton name="42" className="bg-yellow" />
          <OAuthButton name="google" className="bg-white" />
          <OAuthButton name="github" className="bg-foreground" />
        </div>

        {/* Login Button */}
        <Button
          name="Login"
          className="bg-orange border-yellow hover:bg-orange"
          showSpinner={true}
          onClick={() => router.push('/login')}
        />
      </div>


      {/* Right Section with Full-Height Background Image */}
      <div className="w-[20%] md:w-[60%] bg-yellow flex">
      {/* Pixelated Divider */}
      <div className="flag-pixel flex z-50 items-start justify-start"></div>
      <div
          className="md:flex hidden justify-center  md:flex-1"
        >
          <PaddleAnim className="w-full"/>
          <h1 className="text-background text-[90px] lg:text-[120px] font-pixelify absolute bottom-10 right-11">
            REGISTER
          </h1>
        </div>
      </div>
    </div>
  );
}
