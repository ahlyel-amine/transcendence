"use client";
import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/store/authStore";
import { showErrorToast, showSuccessToast } from "@/app/utils/actions/toastActions";
export default function OAuthCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { handleOAuthCallback } = useAuth();
  const [loading, setLoading] = useState(true);
  const code = searchParams.get("code");

  useEffect(() => {
    
    if (code) {
      handleOAuthCallback(code)
        .then((result) => {
          console.log(result, "result");
          if (result.success) {
            showSuccessToast("OAuth login successful");
          }
        })
        .catch((error) => {
         showErrorToast("Error during OAuth login:", error);
          router.push("/login");
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      router.push("/login");
      setLoading(false);
    }
  }, [code,handleOAuthCallback]);

  return loading ? <div>Authenticating...</div> : <div>Authentication complete.</div>;
}