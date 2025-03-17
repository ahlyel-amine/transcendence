"use client";
import React, { useEffect, useState } from "react";
import { redirect, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/store/authStore";
import { showErrorToast, showSuccessToast } from "@/app/utils/actions/toastActions";
import TwoFAVerificationForm from "./TwoFAForm";


export default function OAuthCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { handleOAuthCallback,is2fa } = useAuth();
  const [loading, setLoading] = useState(true);
  const code = searchParams.get("code");
  const [data, setData] = useState({});
  useEffect(() => {
    
    if (code) {
      handleOAuthCallback(code)
        .then((result) => {
          console.log(result, "result");
          if(result.data)
          {
            setData(result.data.user);
          }
          else if (result.success) {
            showSuccessToast("OAuth login successful");
            router.push("/pimpon/profiles/me");
          }
          else {
            showErrorToast("OAuth login failed: " + result.error);
            redirect("/login");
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

return (
  <>
    {loading ? <div>Authenticating...</div> : 
      (is2fa && data ? <TwoFAVerificationForm user={data as string}/> : <div>Authentication complete.</div>)
    }
  </>
);

}