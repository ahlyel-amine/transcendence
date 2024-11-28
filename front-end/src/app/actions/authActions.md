# Auth Actions Documentation

This document provides an overview of the functions available in the `authActions.ts` file, which handles various authentication-related actions.

## Functions

### `validateAndShowErrors`

- **Description**: Validates data against a given schema and shows error toasts if validation fails.
- **Parameters**:
  - `schema`: A Zod schema to validate against.
  - `data`: The data to validate.
- **Returns**: `boolean` indicating whether the validation was successful.

### `simulateSpinner`

- **Description**: Simulates a loading spinner by returning a promise that resolves after 3 seconds.
- **Returns**: A promise that resolves after a delay.

### `handleLogin`

- **Description**: Handles user login by validating input, making an API call, and redirecting on success.
- **Parameters**:
  - `email`: User's email.
  - `password`: User's password.
  - `router`: Router object for navigation.

### `handleRegister`

- **Description**: Handles user registration by validating input, making an API call, and redirecting on success.
- **Parameters**:
  - `router`: Router object for navigation.
  - `username`: User's username.
  - `email`: User's email.
  - `password`: User's password.
  - `password2`: Confirmation of the user's password.

### `handleEmailSubmit`

- **Description**: Handles email submission for password reset by validating input and making an API call.
- **Parameters**:
  - `email`: User's email.

### `handleResetPassword`

- **Description**: Handles password reset by validating input and making an API call.
- **Parameters**:
  - `email`: User's email.
  - `token`: Reset token.
  - `newPassword`: New password.
  - `password2`: Confirmation of the new password.

### `refreshToken`

- **Description**: Refreshes the authentication token by making an API call.
- **Returns**: An object indicating success or failure, and a message if applicable.
