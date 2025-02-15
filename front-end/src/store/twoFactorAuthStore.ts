import { atom, useAtom } from 'jotai';
import { apiGet, apiPost, apiDelete } from '@/app/utils/actions/apiActions';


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
   *
   * @param {string} userName The username of the user.
   * 
   * @returns {boolean} The 2FA status of the user.
   * **/
  const check2FAStatus = async (userName: string) => {
    try {
      const response = await apiGet('twoFactorAuth', 'check2faStatus', userName);
      setTwoFactorAuthStatus(response['2FA']);
      return response['2FA'];
    } catch (error) {
      console.error('Check 2FA status error:', error);
      return false;
    }
  };


  /**
   * This function is used to generate a 2FA backup code.
   *
   * @param {string} id The id of the user.
   * 
   * @returns {string} The 2FA backup code.
   * **/
  const generate2FABackupCode = async (id: string) => {
    try {
      return await apiGet('twoFactorAuth', 'generate2faBackupCode', id);
    } catch (error) {
      console.error('Generate 2FA backup code error:', error);
      return null;
    }
  };



  /**
   * This function is used to disable 2FA for the user.
   *
   * @param {string}
   *  
   * @returns {Object} An object containing the success status and an error message if the disable fails.
   * **/
  const disable2FA = async (userId: string) => {
    try {
      await apiDelete('twoFactorAuth', 'disable2fa', userId);
      setTwoFactorAuthStatus(false);
      return { success: true };
    } catch (error) {
      console.error('Disable 2FA error:', error);
      return { success: false, error: 'Failed to disable 2FA' };
    }
  };


  /**
   * This function is used to generate a 2FA QR code.
   *
   * @param {string} id The id of the user.
   * 
   * @returns {string} The 2FA QR code.
   * **/
  const generate2FAQRCode = async (id: string) => {
    try {
      return await apiGet('twoFactorAuth', 'generate2faQrCode', id);
    } catch (error) {
      console.error('Generate 2FA QR code error:', error);
      return null;
    }
  };


  /**
   * This function is used to verify the 2FA code.
   *
   * @param {string} code The 2FA code.
   *  
   * @returns {Object} An object containing the success status and an error message if the verification fails.
   * **/
  const verify2FACode = async (code: string, userId: number) => {
    try {
      const response = await apiPost('twoFactorAuth', 'verify2faCode', { code, user_id: userId });
      return { success: true, response };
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

