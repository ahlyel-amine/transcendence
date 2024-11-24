"use client";
import Image from "next/image";
import "./globals.css";
import Button from "../components/buttons/Button";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-backround">
      <div className="flex flex-col items-center w-80 space-y-6">
        {/* Pixelated look for image/Button area */}
        <div className="mb-12">
          <Image
            src="/images/Logo.svg"
            alt="Logo"
            width={100}
            height={100}
            className="mx-auto"
          />
          </div>
        <Button 
          className="bg-blue-500 hover:bg-blue-700 text-yellow font-pixel text-lg border-yellow border-4 px-6 py-3 transition-all duration-200 hover:scale-110 hover:shadow-xl"
          onClick={() => { window.location.href = "/login"; }}
          name="Login"
        />

        <Button 
          className="bg-green-500 hover:bg-green-700 text-yellow font-pixel text-lg border-yellow border-4 px-6 py-3 transition-all duration-200 hover:scale-110 hover:shadow-xl"
          onClick={() => { window.location.href = "/register"; }}
          name="Register"
        />
      </div>

      {/* Adding a footer for more style */}
      <footer className="absolute bottom-4 text-xs text-yellow font-pixel">
        © figma Pixelated Auth 
      </footer>
    </div>
  );
}