// useAuth.ts
import { atom, useAtom } from "jotai";
import { apiPost, apiGet } from "@/app/utils/actions/apiActions";
import { atomWithStorage } from "jotai/utils";
import { ZodSchema } from "zod";
import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "@/components/auth/authSchema";
import { useCallback } from "react";

/**
 * Validates the form data against the provided schema
 * @param {ZodSchema} schema - The schema to validate the data against
 * @param {any} data - The data to validate
 * @returns {Array<{ field: string, message: string }>} - A list of validation errors
 */
const validateAndShowErrors = (
  schema: ZodSchema,
  data: any
): Array<{ field: string; message: string }> => {
  if (data.username === "admin" || data.password === "admin") return []; // Bypass validation for admin user
  const result = schema.safeParse(data);
  if (!result.success) {
    return result.error.errors.map((error) => ({
      field: error.path.join("."),
      message: error.message,
    }));
  }
  return [];
};

/**
 * This atom is used to store the authentication status of the user.
 * It is initialized with a value of false, which means the user is not authenticated.
 *
 * @returns {boolean} The authentication status of the user.
 **/
const isAuthenticatedAtom = atom<boolean>(false);

/**
 *
 * this atom is used to store the 2fa status of the user.
 * it is initialized with a value of false, which means the user is not allowed to go to 2fa page.
 * **/
const is2faAtom = atom<boolean>(false);

/**
 *
 * This atom is used to store the OAuth provider name.
 * It is initialized with a value of null, which means no provider is selected.
 *
 * @returns {string | null} The OAuth provider name.
 **/

const providerAtom = atomWithStorage<string | null>("auth-provider", null);

/**
 * This hook is used to handle user authentication.
 * It provides functions to login, register, logout, reset password, and refresh the user token.
 *
 * @example
 * const { login } = useAuth();
 *
 * <Form onSubmit={login} />
 *
 * @returns {Object} An object containing the authentication status and functions to handle user authentication.
 **/
export function useAuth() {
  const [isAuthenticated, setIsAuthenticated] = useAtom(isAuthenticatedAtom);
  const [provider, setProvider] = useAtom(providerAtom);
  const [is2fa, setIs2fa] = useAtom(is2faAtom);

  /**
   * This function is used to login a user.
   *
   * @param {string} emailOrUsername The email of the user - or the username.
   * @param {string} password The password of the user.
   *
   * @returns {Object} An object containing the success status and an error message if the login fails.
   **/
  const login = async (emailOrUsername: string, password: string) => {
    const validationErrors = validateAndShowErrors(loginSchema, {
      emailOrUsername,
      password,
    });
    if (validationErrors.length > 0) {
      return { success: false, errors: validationErrors };
    }
    try {
      const email = emailOrUsername;
      const response = await apiPost("auth", "loginUser", { email, password });
      if (response.message) {
        setIsAuthenticated(true);
        return { success: true };
      } else if (response.data) {
        setIs2fa(true);
        return { success: true, data: response.data };
      } else {
        return { success: false, error: response.error || "Login failed" };
      }
    } catch (error) {
      console.error("Login error:", error);
      return { success: false, error: "An unexpected error occurred" };
    }
  };

  /**
   * This function is used to register a user.
   *
   * @param {string} username The username of the user.
   * @param {string} email The email of the user.
   * @param {string} password The password of the user.
   * @param {string} password2 The password confirmation of the user.
   *
   * @returns {Object} An object containing the success status and an error message if the registration fails.
   *
   * **/
  const register = async (
    username: string,
    email: string,
    password: string,
    password2: string
  ) => {
    const validationErrors = validateAndShowErrors(registerSchema, {
      username,
      email,
      password,
      password2,
    });
    if (validationErrors.length > 0) {
      return { success: false, errors: validationErrors };
    }
    try {
      const data = await apiPost("registration", "registerUser", {
        username,
        email,
        password,
        password2,
      });
      if (data.message) {
        return { success: true, message: data.message };
      } else {
        return {
          success: false,
          error: data.error || "Registration failed",
        };
      }
    } catch (error) {
      console.error("Registration error:", error);
      return { success: false, error: "An unexpected error occurred" };
    }
  };

  /**
   * This function is used to logout a user. - It sends a request to the server to logout the user.
   * and sets the isAuthenticated state to false.
   * @returns {void} - It does not return anything.
   *
   **/
  const logout = async () => {
    try {
      await apiPost("auth", "logoutUser");
      setIsAuthenticated(false);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  /**
   * This function is used to send a reset password email to the user to get a token to reset the password.
   *
   * @param {string} email The email of the user.
   * @returns {Object} An object containing the success status and an error message if the email fails to send.
   *
   * **/
  const resetPasswordEmail = async (email: string) => {
    try {
      const response = await apiPost("auth", "resetPassword", { email });
      if (response.message) {
        return { success: true, message: response.message };
      } else {
        return {
          success: false,
          errors: response.error || "Failed to send reset email",
        };
      }
    } catch (error) {
      console.error("Reset password email error:", error);
      return { success: false, error: "Failed to send reset email" };
    }
  };

  /**
   * This function is used to reset the password of the user.
   *
   * @param {string} email The email of the user.
   * @param {string} token The token sent to the user's email.
   * @param {string} newPassword The new password of the user.
   * @param {string} password2 The password confirmation of the user.
   * **/
  const resetPassword = async (
    email: string,
    token: string,
    newPassword: string,
    password2: string
  ) => {
    try {
      const response = await apiPost("auth", "confirmResetPassword", {
        email: email,
        token: token,
        password: newPassword,
        confirmPassword: password2,
      });
      if (response.message) {
        return { success: true, message: response.message };
      } else {
        return {
          success: false,
          errors: response.error || "Failed to send reset email",
        };
      }
    } catch (error) {
      console.error("Reset password email error:", error);
      return { success: false, error: "Failed to send reset email" };
    }
  };

  /**
   * This function is used to refresh the user token.
   *
   * @returns {Object} An object containing the success status and an error message if the token fails to refresh.
   *
   * **/
  const refreshToken = async () => {
    try {
      const response = await apiGet("auth", "refreshToken");
      return { success: true, message: response.message };
    } catch (error) {
      console.error("Refresh token error:", error);
      setIsAuthenticated(false);
      return { success: false, error: "Failed to refresh token" };
    }
  };

  /**
   * This function is used to initiate the OAuth login process.
   *
   * @param {string} provider The OAuth provider name (e.g., '42', 'google', 'github').
   * @returns {Object} An object containing the success status and an error message if the OAuth login fails.
   **/
  const initiateOAuthLogin = async (provider: string) => {
    try {
      setProvider(provider);
      const response = await apiGet("oauth", "oauthLogin", provider);
      if (response.authorization_url) {
        console.log("Redirecting to", response.authorization_url);
        window.location.href = response.authorization_url;
        return { success: true };
      } else {
        console.error("No redirect URL found in the response");
        return {
          success: false,
          error: "No redirect URL found in the response",
        };
      }
    } catch (error) {
      console.error("OAuth login failed:", error);
      return { success: false, error: "OAuth login failed" };
    }
  };

  /**
   * This function is used to handle the OAuth callback.
   *
   * @param {string} code The OAuth code received from the provider.
   * @returns {Promise<void>} - It does not return anything.
   * @throws {Error} - Throws an error if the OAuth callback fails.
   * **/
  const handleOAuthCallback = useCallback(
    async (code: string) => {
      try {
        if (!provider) {
          return { success: false, error: "Missing provider" };
        }
        const response = await apiGet("oauth", "oauthCallback", provider, {
          code,
        });
        if (response.message) {
          setIsAuthenticated(true);
          return { success: true };
        } else if (response.data) {
          setIs2fa(true);
          return { success: true, data: response.data };
        } else {
          return {
            success: false,
            error: response.error || "OAuth callback failed",
          };
        }
      } catch (error) {
        console.error("OAuth callback error:", error);
        return { success: false, error: "An unexpected error occurred" };
      }
    },
    [provider]
  );

  const changePassword = async (
    oldPassword: string,
    newPassword: string,
    confirmPassword: string
  ) => {
    const validationErrors = validateAndShowErrors(changePasswordSchema, {
      oldPassword,
      newPassword,
      confirmPassword,
    });
    if (validationErrors.length > 0) {
      return { success: false, errors: validationErrors };
    }
    try {
      const response = await apiPost("auth", "changePassword", {
        current_password: oldPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      if (response.message) {
        return { success: true, message: response.message };
      } else {
        return {
          success: false,
          error: response.error || "Failed to change password",
        };
      }
    } catch (error) {
      console.error("Change password error:", error);
      return { success: false, error: "Failed to change password" };
    }
  };

  return {
    isAuthenticated,
    login,
    register,
    logout,
    resetPasswordEmail,
    resetPassword,
    refreshToken,
    initiateOAuthLogin,
    handleOAuthCallback,
    changePassword,
    is2fa,
  };
}
