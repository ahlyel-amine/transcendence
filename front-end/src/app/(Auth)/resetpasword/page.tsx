"use client";
import React, { useState } from 'react';
import Image from 'next/image';
import '../auth.css';
import InputField from '../../../components/Form/inputFields';
import Button from '../../../components/buttons/Button';
import { handleEmailSubmit, handleResetPassword } from '../../actions/authActions';

const ResetPassword = () => {
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [step, setStep] = useState(0);

  return (
    <div className='flex flex-col h-screen justify-center items-center bg-yellow'>
      <h1 className='flex flex-row align-middle text-background m-20' style={{ fontSize: '80px' }}>Welp dont forgir again</h1>
      <div className='right-0 absolute'>
        <Image
          src='/images/auth/flag.svg'
          alt='flag'
          width={200}
          height={200}
          className='mx-auto rotate-180'
        />
      </div>
      <div className='left-0 absolute'>
        <Image
          src='/images/auth/flag.svg'
          alt='flag'
          width={200}
          height={200}
          className='mx-auto'
        />
      </div>
      <div className='flex w-[60%] h-[40%]'>
        <div className='flex bg-background flex-col justify-center p-6 space-y-6 items-center w-[50%]'>
          <div className="mb-12">
            <Image
              src="/images/Logo.svg"
              alt="Logo"
              width={100}
              height={100}
              className="mx-auto"
            />
          </div>
          <div className="w-full max-w-xs space-y-3">
            {step === 0 && (
              <>
                <InputField
                  id="email"
                  type="email"
                  placeholder="Email"
                  value={email}
                  onInput={(e) => setEmail(e.target.value)}
                  className=""
                />
                <Button
                  name="Send Email"
                  className="w-full p-3 bg-orange text-white hover:bg-orange transition-all duration-150"
                  onClick={() => {
                    handleEmailSubmit(email);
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
                  className=""
                />
                <InputField
                  id="newPassword"
                  type="password"
                  placeholder="New Password"
                  value={newPassword}
                  onInput={(e) => setNewPassword(e.target.value)}
                  className=""
                />
                <InputField
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onInput={(e) => setConfirmPassword(e.target.value)}
                  className=""
                />
                <Button
                  name="Reset Password"
                  className="w-full p-3 bg-green text-white hover:bg-green transition-all duration-150"
                  onClick={() => handleResetPassword(email, token, newPassword, confirmPassword)}
                />
              </>
            )}
          </div>
        </div>
        <div className='flex bg-background justify-center items-center w-[50%]'>
          <Image
            src="/images/key.svg"
            alt="Logo"
            width={300}
            height={418}
            className="mx-auto"
          />
        </div>
        <div className='lg:flex justify-center hidden relative items-center w-[10%]'>
          <Image
            src='/images/auth/flag.svg'
            alt='flag'
            width={100}
            height={100}
          />
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
