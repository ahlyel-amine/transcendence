"use client";
import PasswordForm from '@/components/settings/forms/PasswordForm';
import { TwoFactorSetup } from '@/components/settings/forms/TwoFactorSetupForm';
import React from 'react';

function SecurityPage() {

  return (
    <div className="flex overflow-hidden flex-col flex-1 shrink justify-center px-16 py-16 text-4xl basis-0 max-md:px-5 max-md:max-w-full">
      <div className="flex shrink flex-col h-[68vh] w-full md:flex-row gap-8">
        {/* Password Form Section */}
        <div className="md:w-1/2 flex-col flex items-center justify-center">
          <PasswordForm />
        </div>

        {/* Two-Factor Setup Section */}
        <div className="w-1/2 flex flex-col items-center justify-center">
          <TwoFactorSetup />
        </div>
      </div>
    </div>
  );
}

export default SecurityPage;
