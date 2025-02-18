"use client";
import React, { useState } from 'react';
import Image from 'next/image';
import InputField from '../../../components/auth/input/inputFields';
import Button from '../../../components/buttons/Button';

const ResetPassword = () => {
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [step, setStep] = useState(0);

  return (
    <div className='flex flex-col h-screen justify-center items-center bg-yellow p-4 sm:p-6 md:p-8'>
      {/* Title */}
      <h1 className='text-background text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-center mb-8 sm:mb-12 md:mb-16'>
        Welp, don't forget again
      </h1>

      {/* Flags (Top and Bottom) */}
      <div className='hidden sm:block absolute top-0 right-0'>
        <Image
          src='/images/auth/flag.svg'
          alt='flag'
          width={150}
          height={150}
          className='rotate-180'
        />
      </div>
      <div className='hidden sm:block absolute bottom-0 left-0'>
        <Image
          src='/images/auth/flag.svg'
          alt='flag'
          width={150}
          height={150}
        />
      </div>

      {/* Main Container */}
      <div className='flex flex-col md:flex-row w-full max-w-4xl bg-background rounded-lg shadow-lg overflow-hidden'>
        {/* Left Section (Form) */}
        <div className='flex flex-col justify-center p-6 space-y-6 w-full md:w-1/2'>
          <div className="mb-8">
            <Image
              src="/images/Logo.svg"
              alt="Logo"
              width={80}
              height={80}
              className="mx-auto"
            />
          </div>
          <div className="w-full space-y-4">
            {step === 0 && (
              <>
                <InputField
                  id="email"
                  type="email"
                  placeholder="Email"
                  value={email}
                  onInput={(e) => setEmail(e.target.value)}
                  className="w-full"
                />
                <Button
                  name="Send Email"
                  className="w-full p-3 bg-orange text-white hover:bg-orange-dark transition-all duration-150"
                  onClick={() => {
                    // handleEmailSubmit(email);
                    setStep(1);
                  }}
                />
              </>
            )}
            {step === 1 && (
              <>
                <InputField
                  id="token"
                  type="text"
                  placeholder="Token"
                  value={token}
                  onInput={(e) => setToken(e.target.value)}
                  className="w-full"
                />
                <InputField
                  id="newPassword"
                  type="password"
                  placeholder="New Password"
                  value={newPassword}
                  onInput={(e) => setNewPassword(e.target.value)}
                  className="w-full"
                />
                <InputField
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onInput={(e) => setConfirmPassword(e.target.value)}
                  className="w-full"
                />
                <Button
                  name="Reset Password"
                  className="w-full p-3 bg-green text-white hover:bg-green-dark transition-all duration-150"
                  // onClick={() => handleResetPassword(email, token, newPassword, confirmPassword)}
                />
              </>
            )}
          </div>
        </div>

        {/* Right Section (Key Image) */}
        <div className='hidden md:flex justify-center items-center w-1/2 bg-background'>
          <Image
            src="/images/key.svg"
            alt="Key"
            width={300}
            height={418}
            className="mx-auto"
          />
        </div>
      </div>

      {/* Side Flag (Desktop Only) */}
      <div className='hidden lg:flex absolute right-0 top-1/2 transform -translate-y-1/2'>
        <Image
          src='/images/auth/flag.svg'
          alt='flag'
          width={100}
          height={100}
        />
      </div>
    </div>
  );
};

export default ResetPassword;