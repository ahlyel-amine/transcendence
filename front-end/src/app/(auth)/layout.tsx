"use client";
import React from "react";
import Image from "next/image";
import PaddleAnim from "@/components/3dAnimations/PaddleAnim";
import OAuthForm from "@/components/auth/OAuthForm";
import { redirect, usePathname } from "next/navigation";
import { useAuth } from "@/store/authStore";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {

  const pathname = usePathname();
  const title = pathname ? pathname.substring(pathname.lastIndexOf('/') + 1).toUpperCase() : '';
  console.log("Title:", title);
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    redirect("/pimpon/profiles/me");
  }
  
  return (
    <div className="flex h-screen w-screen flex-col md:flex-row">
      {/* Left Section for the form */}
      <div className="w-full md:w-[40%] lg:w-[35%] flex flex-col justify-center items-center p-6 space-y-4 sm:space-y-6">
        {/* Logo */}
        <div className="mb-6 sm:mb-8 md:mb-12">
          <Image
            src="/images/Logo.svg"
            alt="Logo"
            width={100}
            height={100}
            className="mx-auto"
          />
        </div>
        {children}
        {/* OAuth buttons */}
        {(title !== "2FA" && title !== "RESET-PASSWORD") ? (
          <OAuthForm />) : (null
        )}
      </div>

      {/* Right Section with Full-Height Background Image */}
      <div className="hidden md:flex md:w-[60%] lg:w-[65%] bg-yellow relative">
        {/* Pixelated Divider */}
        <div className="flag-pixel flex z-50 items-start justify-start"></div>
        <div className="flex justify-center items-center w-full h-full">
          <PaddleAnim className="w-full h-full" />
          <h1 className="text-background text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl absolute bottom-6 sm:bottom-8 md:bottom-10 right-6 sm:right-8 md:right-11">
            {title}
          </h1>
        </div>
      </div>
    </div>
  );
}