"use client";

import React from "react";
import Image from "next/image";
import { useAuth } from "@/store/authStore";

// OAuth providers configuration
const oauthProviders = [
    { name: "42", className: "bg-yellow hover:bg-yellow-600" },
    { name: "google", className: "bg-white hover:bg-gray-100 border border-gray-300" },
    { name: "github", className: "bg-foreground hover:bg-gray-800 text-white" },
];

export default function OAuthForm() {
    const { initiateOAuthLogin } = useAuth();
    return (
        <div className="flex flex-col space-y-4">
            <h3 className="text-center text-lg font-semibold">Or sign in with:</h3>
            <div className="flex justify-between space-x-4">
                {oauthProviders.map((provider) => (
                    <button
                        key={provider.name}
                        onClick={async () => await initiateOAuthLogin(provider.name)}
                        className={`${provider.className} flex-1 flex  p-2 transition-colors`}
                    >
                        <Image
                            src={`/images/auth/oauth/${provider.name}.png`}
                            alt={provider.name}
                            width={35}
                            height={35}
                            className="mx-auto"
                        />
                    </button>
                ))}
            </div>
        </div>
    );
}