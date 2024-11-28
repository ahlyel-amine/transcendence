# Toast Actions Documentation

This document provides an overview of the functions available in the `toastActions.tsx` file, which handles displaying toast notifications using the `react-toastify` library.

## Functions

### `showToast`

- **Description**: Displays a toast notification with a custom message and type.
- **Parameters**:
  - `message`: The message to display in the toast.
  - `type`: The type of toast ('error', 'warning', 'success', 'info').
  - `delay`: Optional delay for auto-closing the toast (default is 5000ms).
- **Returns**: The ID of the displayed toast.

### `showErrorToast`

- **Description**: Displays an error toast notification.
- **Parameters**:
  - `message`: The message to display in the toast.
  - `delay`: Optional delay for auto-closing the toast.

### `showWarningToast`

- **Description**: Displays a warning toast notification.
- **Parameters**:
  - `message`: The message to display in the toast.
  - `delay`: Optional delay for auto-closing the toast.

### `showSuccessToast`

- **Description**: Displays a success toast notification.
- **Parameters**:
  - `message`: The message to display in the toast.
  - `delay`: Optional delay for auto-closing the toast.

### `showInfoToast`

- **Description**: Displays an informational toast notification.
- **Parameters**:
  - `message`: The message to display in the toast.
  - `delay`: Optional delay for auto-closing the toast.