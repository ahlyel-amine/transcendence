// components/auth/ResetPasswordForm.tsx
import React from 'react';
import InputField from '../auth/input/inputFields';
import Button from '../buttons/Button';

interface ResetPasswordFormProps {
  step: number; 
  email: string;
  token: string;
  newPassword: string; 
  confirmPassword: string; 
  setEmail: (value: string) => void; 
  setToken: (value: string) => void; 
  setNewPassword: (value: string) => void;
  setConfirmPassword: (value: string) => void;
  handleEmailSubmit: () => void;
  handleResetPassword: () => void;
}

const ResetPasswordForm: React.FC<ResetPasswordFormProps> = ({
  step,
  email,
  token,
  newPassword,
  confirmPassword,
  setEmail,
  setToken,
  setNewPassword,
  setConfirmPassword,
  handleEmailSubmit,
  handleResetPassword,
}) => {
  return (
    <div className="w-full space-y-4">
      {/* Step 0: Enter Email */}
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
            onClick={handleEmailSubmit}
          />
        </>
      )}

      {/* Step 1: Enter Token and New Password */}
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
            onClick={handleResetPassword}
          />
        </>
      )}
    </div>
  );
};

export default ResetPasswordForm;