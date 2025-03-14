"use client";

import React, { useState, useEffect, Suspense } from "react";
import { Card } from "@/components/shared/Card";
import SaveButton from "../shared/SaveButton";
import QRCodeDisplay from "../shared/QRCodeDisplay";
import BackupCodesDisplay from "../shared/BackupCodesDisplay";
import { use2FA } from "@/store/twoFactorAuthStore";
import { set } from "zod";
import LoadingFlag from "@/components/LoadingFlag";

export function TwoFactorSetup() {
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [showQRCode, setShowQRCode] = useState(false);
  const [loading, setLoading] = useState(false); // New loading state

  const {
    twoFactorAuthStatus,
    twoFactorAuthVerified,
    check2FAStatus,
    generate2FAQRCode,
    verify2FACode,
    generate2FABackupCode,
    disable2FA,
    resetTwoFactorAuthVerified,
  } = use2FA();

  // Check 2FA status on component mount
  useEffect(() => {
    const checkStatus = async () => {
      setLoading(true); // Start loading
      await check2FAStatus();
      setLoading(false); // End loading
    };
    if (!showQRCode) checkStatus();
  }, []);

  const handleActivate2FA = async () => {
    try {
      setLoading(true); // Start loading
      const qrCodeData = await generate2FAQRCode();
      setQrCode(qrCodeData);
      setShowQRCode(true);
    } catch (error) {
      console.error("Failed to fetch QR code:", error);
    } finally {
      setLoading(false); // End loading
    }
  };

  const handleVerify2FA = async (code: string) => {
    setLoading(true); // Start loading
    const verificationResult = await verify2FACode(code);
    if (verificationResult.success) {
      const backupCodesResponse = await generate2FABackupCode();
      setBackupCodes(Object.values(backupCodesResponse.backup_codes));
    }
    setLoading(false); // End loading
    return verificationResult;
  };

  const handleDisable2FA = async () => {
    try {
      setLoading(true); // Start loading
      await disable2FA();
      setBackupCodes([]);
      setShowQRCode(false);
      resetTwoFactorAuthVerified();
    } catch (error) {
      console.error("Failed to disable 2FA:", error);
    } finally {
      setLoading(false); // End loading
    }
  };

  const ondone = () => {
    setLoading(true); // Start loading
    check2FAStatus().then(() => {
      setQrCode(null);
      setBackupCodes([]);
      setShowQRCode(false);
      resetTwoFactorAuthVerified();
      setLoading(false); // End loading
    });
  };

  return (
    <Card className="w-full space-y-4 flex flex-col h-[68vh] items-center justify-center gap-8 bg-zinc-500 bg-opacity-10 border-black border-opacity-20 shadow-[0px_4px_0px_rgba(255,255,255,0.2)]">
      {loading ? (
        <div className="flex justify-center">
          loading...
        </div>
      ) : (
        <>
          {!twoFactorAuthStatus ? (
            <>
              {!showQRCode ? (
                <div className="flex flex-col items-center justify-center space-y-6">
                  <div className="flex flex-col items-center justify-center space-y-4">
                    <p className="text-white text-center">
                      Protect your account with an extra layer of security.
                    </p>
                  </div>
                  <div className="flex w-full px-16 items-center justify-center space-y-4">
                    <SaveButton
                      onClick={handleActivate2FA}
                      text={"Enable 2FA"}
                      className="bg-green justify-center items-center w-1/2"
                    />
                  </div>
                </div>
              ) : (
                twoFactorAuthVerified ? (
                  <BackupCodesDisplay
                    backupCodes={backupCodes}
                    onDone={ondone}
                  />
                ) : (
                  <Suspense fallback={<p>Loading...</p>}>
                    <QRCodeDisplay qrCode={qrCode} onVerify={handleVerify2FA} />
                  </Suspense>
                )
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center space-y-6">
              <p className="text-white text-center">
                You have 2FA enabled on your account.
              </p>
              <SaveButton
                onClick={handleDisable2FA}
                text="Disable 2FA"
                className="w-1/2 mx-auto flex justify-center items-center text-white bg-red hover:bg-orange"
              />
            </div>
          )}
        </>
      )}
    </Card>
  );
}