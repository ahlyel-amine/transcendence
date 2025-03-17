import { atom, useAtom } from 'jotai';
import { apiGet, apiPost, apiDelete } from '@/app/utils/actions/apiActions';
import { useProfile } from './profileStore';
import { atomWithStorage } from 'jotai/utils';
import { use, useEffect } from 'react';

/**
 * This atom is used to store the 2FA status of the user.
 * It is initialized with a value of false, which means the user does not have 2FA enabled.
 * 
 * @returns {boolean} The 2FA status of the user.
 **/
const twoFactorAuthStatusAtom = atom<boolean>(false);


/** 
 * This hook is used to handle user 2FA.
 * It provides functions to check 2FA status, generate 2FA backup code, disable 2FA, generate 2FA QR code, and verify 2FA code.
 * 
 * @example
 * const {check2FAStatus} = use2FA();
 * 
 * <Button onClick={check2FAStatus} />
 * 
 * @returns {Object} An object containing the 2FA status and functions to handle user 2FA.
 **/

export function use2FA() {
  const [twoFactorAuthStatus, setTwoFactorAuthStatus] = useAtom(twoFactorAuthStatusAtom);

  /**
   * This function is used to check the 2FA status of the user.
   *   * 
   * @returns {boolean} The 2FA status of the user.
   * **/
  const check2FAStatus = async () => {
    try {
      const response = await apiGet('twoFactorAuth', 'check2faStatus');
      setTwoFactorAuthStatus(response["2FA stat"]);
      return response["2FA stat"];
    } catch (error) {
      console.error('Check 2FA status error:', error);
      return false;
    }
  };

  /**
   * This function is used to generate a 2FA backup code.
   *   * 
   * @returns {string} The 2FA backup code.
   * **/
  const generate2FABackupCode = async () => {
    try {
      return await apiGet('twoFactorAuth', 'generate2faBackupCode');
    } catch (error) {
      console.error('Generate 2FA backup code error:', error);
      return null;
    }
  };



  /**
   * This function is used to disable 2FA for the user.
   *   
   * @returns {Object} An object containing the success status and an error message if the disable fails.
   * **/
  const disable2FA = async () => {
    try {
     const response =  await apiDelete('twoFactorAuth', 'disable2fa');
     console.log(" zarbo3 ", response);
     if (response.status === 204) setTwoFactorAuthStatus(false);
      return { success: true };
    } catch (error) {
      console.error('Disable 2FA error:', error);
      return { success: false, error: 'Failed to disable 2FA' };
    }
  };


  /**
   * This function is used to generate a 2FA QR code.
   *   * 
   * @returns {string} The 2FA QR code.
   * **/
  const generate2FAQRCode = async () => {
    try {
      return await apiGet('twoFactorAuth', 'generate2faQrCode').then((response) => response.qr_code);
    } catch (error) {
      console.error('Generate 2FA QR code error:', error);
      return null;
    }
  };


  /**
   * This function is used to verify the 2FA code.
   *
   * @param {string} code The 2FA code.
   * @param {string} userName The username of the user.
   *  
   * @returns {Object} An object containing the success status and an error message if the verification fails.
   * **/
  const verify2FACode = async (code: string,userName :string ) => {
    try {
      const response = await apiPost('twoFactorAuth', 'verify2faCode', { code, username: userName });
      
      if (response.message === "valid") {
        return { success: true };
      }        
        else if (response.status_code === 201) {
          return { success: true };
        }
      else {
        return { success: false, error: 'Invalid verification code' };
      }
    } catch (error) {
      console.error('Verify 2FA code error:', error);
      return { success: false, error: 'Failed to verify 2FA code' };
    }
  };


  return {
    twoFactorAuthStatus,
    check2FAStatus,
    generate2FABackupCode,
    disable2FA,
    generate2FAQRCode,
    verify2FACode,
  };
}