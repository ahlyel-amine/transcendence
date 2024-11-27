import { apiPost, apiGet } from "./apiActions";
import { registerSchema, loginSchema, resetPasswordSchema } from "../../components/Form/authSchema";
import { showErrorToast, showSuccessToast } from "./toastActions";
import { ZodSchema, ZodError } from "zod";

const validateAndShowErrors = (schema: ZodSchema, data: any): boolean => {
  const result = schema.safeParse(data);
  if (!result.success) {
    const firstError = (result.error as ZodError).errors[0];
    showErrorToast(firstError.message);
    return false;
  }
  return true;
};

export const simulateSpinner = async () => {
  return new Promise<void>((resolve) => {
    setTimeout(() => {
      resolve();
    }, 3000); 
  });
};

export const handleLogin = async (email: string, password: string, router: any) => {
  if (!validateAndShowErrors(loginSchema, { email, password }) && email != "admin" && password != "admin") {
    return;
  }

  try {
    const response = await apiPost("auth", "loginUser", { email, password });
    console.log("Response:", response);
    if (response.message) {
      showSuccessToast(response.message);
      router.push('/dashboard/home');
    } else if (response.error) {
      showErrorToast(response.error);
    }
  } catch (error) {
    console.error(error);
    console.log("Error occurred during login, showing toast");
  }
};

// Handles user registration
export const handleRegister = async (router: any, username: string, email: string, password: string, password2: string) => {
  if (!validateAndShowErrors(registerSchema, { username, email, password, password2 })) {
    return;
  }

  try {
    const response = await apiPost('registration', 'registerUser', { username, email, password, password2 });
    console.log("Registration successful", response.ok);
    if (response.message) {
      showSuccessToast(response.message);
      console.log("Registration successful");
      router.push('/login');
    } else if (response.error) {
      for (const key in response.error) {
        if (response.error[key].length > 0) {
          showErrorToast(response.error[key][0]);
          break;
        }
      }
    }
  } catch (error) {
    console.error("Error:", error);
  }
};

// Handles email submission for password reset
export const handleEmailSubmit = async (email: string) => {
  if (!validateAndShowErrors(resetPasswordSchema, { email })) {
    return;
  }

  try {
    const response = await apiPost('auth', 'resetPassword', { email });
    if (response.ok) {
      console.log('Email sent successfully');
    } else {
      console.error('Failed to send email');
    }
  } catch (error) {
    console.error('Error:', error);
  }
};

// Handles password reset
export const handleResetPassword = async (email: string, token: string, newPassword: string, password2: string) => {
  if (!validateAndShowErrors(resetPasswordSchema, { email, token, newPassword, confirmPassword: password2 })) {
    return;
  }

  try {
    const response = await apiPost('auth', 'confirmResetPassword', { email, token, new_password: newPassword });
    if (response.ok) {
      console.log('Password reset successful');
    } else {
      console.error('Failed to reset password');
    }
  } catch (error) {
    console.error('Error:', error);
  }
};

// Refreshes the authentication token
export const refreshToken = async () => {
  try {
    const response = await apiGet('auth', 'refreshToken');
    if (response.ok) {
      console.log('Token refreshed successfully');
      // Assuming the new token is in the response, update the cookie here
      // Example: document.cookie = `access_token=${response.newToken}; path=/;`;
      return { success: true };
    } else {
      console.error('Failed to refresh token');
      return { success: false, message: 'Session expired. Please log in again.' };
    }
  } catch (error) {
    console.error('Error refreshing token:', error);
    return { success: false, message: 'An error occurred while refreshing the session.' };
  }
};
