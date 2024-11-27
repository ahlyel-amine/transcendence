# API Actions Documentation

This document provides an overview of the functions available in the `apiActions.ts` file, which handles HTTP requests to various API endpoints.

## Functions

### `apiGet`

- **Description**: Makes a GET request to the specified API endpoint.
- **Parameters**:
  - `category`: The category of the API endpoint.
  - `urlKey`: The specific endpoint within the category.
  - `id`: Optional identifier for the endpoint.
  - `params`: Additional parameters for the request.
- **Returns**: The JSON response from the API.

### `apiPost`

- **Description**: Makes a POST request to the specified API endpoint.
- **Parameters**:
  - `category`: The category of the API endpoint.
  - `urlKey`: The specific endpoint within the category.
  - `data`: The data to be sent in the request body.
  - `id`: Optional identifier for the endpoint.
  - `params`: Additional parameters for the request.
- **Returns**: The JSON response from the API.

### `apiPut`

- **Description**: Makes a PUT request to the specified API endpoint.
- **Parameters**:
  - `category`: The category of the API endpoint.
  - `urlKey`: The specific endpoint within the category.
  - `data`: The data to be sent in the request body.
  - `id`: Optional identifier for the endpoint.
  - `params`: Additional parameters for the request.
- **Returns**: The JSON response from the API.

### `apiDelete`

- **Description**: Makes a DELETE request to the specified API endpoint.
- **Parameters**:
  - `category`: The category of the API endpoint.
  - `urlKey`: The specific endpoint within the category.
  - `id`: Optional identifier for the endpoint.
  - `params`: Additional parameters for the request.
- **Returns**: The JSON response from the API.
