import apiUrls from '../../apiUrls';

type ApiUrlCategory = keyof typeof apiUrls;
type ApiUrlKeys<T extends ApiUrlCategory> = keyof typeof apiUrls[T];
type ApiUrlFunction = (id?: string, ...params: any[]) => string;
type ApiUrlParams<T extends ApiUrlCategory> = Record<string, any>;

const defaultHeaders = {
  'Content-Type': 'application/json',
};

/**
 * Makes a GET request to the specified API endpoint.
 * @param category - The category of the API endpoint.
 * @param urlKey - The specific endpoint within the category.
 * @param id - Optional identifier for the endpoint.
 * @param params - Additional parameters for the request.
 * @returns The JSON response from the API.
 */
export const apiGet = async <T extends ApiUrlCategory>(category: T, urlKey: ApiUrlKeys<T>, id?: string, params: ApiUrlParams<T> = {} ) => {
  const urlFunction = apiUrls[category][urlKey] as unknown as ApiUrlFunction;
  const url = urlFunction(id, ...Object.values(params));
  const response = await fetch(url, {
    method: 'GET',
    headers: defaultHeaders,
    ...params,
    credentials: 'include',
  });
  return response.json();
};

/**
 * Makes a POST request to the specified API endpoint.
 * @param category - The category of the API endpoint.
 * @param urlKey - The specific endpoint within the category.
 * @param data - The data to be sent in the request body.
 * @param id - Optional identifier for the endpoint.
 * @param params - Additional parameters for the request.
 * @returns The JSON response from the API.
 */
export const apiPost = async <T extends ApiUrlCategory>(category: T, urlKey: ApiUrlKeys<T>, data = {}, id?: string, params: ApiUrlParams<T> = {}) => {
  const urlFunction = apiUrls[category][urlKey] as unknown as ApiUrlFunction;
  const url = urlFunction(id, ...Object.values(params));
  
  const isFormData = data instanceof FormData;
  
  const headers = isFormData ? {} : defaultHeaders;
  
  const response = await fetch(url, {
    method: 'POST',
    headers,
    credentials: 'include',
    body: isFormData ? data : JSON.stringify(data),
    ...params,
  });
  
  return response.json();
};

/**
 * Makes a PUT request to the specified API endpoint.
 * @param category - The category of the API endpoint.
 * @param urlKey - The specific endpoint within the category.
 * @param data - The data to be sent in the request body.
 * @param id - Optional identifier for the endpoint.
 * @param params - Additional parameters for the request.
 * @returns The JSON response from the API.
 */
export const apiPut = async <T extends ApiUrlCategory>(category: T, urlKey: ApiUrlKeys<T>, data = {}, id?: string, params: ApiUrlParams<T> = {}) => {
 const urlFunction = apiUrls[category][urlKey] as unknown as ApiUrlFunction;
  const url = urlFunction(id, ...Object.values(params));
  const response = await fetch(url, {
    method: 'PUT',
    headers: defaultHeaders,
    credentials: 'include',
    body: JSON.stringify(data),
    ...params,
  });
  return response.json();
};

/**
 * Makes a DELETE request to the specified API endpoint.
 * @param category - The category of the API endpoint.
 * @param urlKey - The specific endpoint within the category.
 * @param id - Optional identifier for the endpoint.
 * @param params - Additional parameters for the request.
 * @returns The JSON response from the API.
 */
export const apiDelete = async <T extends ApiUrlCategory>(category: T, urlKey: ApiUrlKeys<T>, id?: string, params: ApiUrlParams<T> = {}) => {
 const urlFunction = apiUrls[category][urlKey] as unknown as ApiUrlFunction;
  const url = urlFunction(id, ...Object.values(params));
  const response = await fetch(url, {
    method: 'DELETE',
    headers: defaultHeaders,
    credentials: 'include',
    ...params,
  });
  return response;
};

export const apiPatch = async <T extends ApiUrlCategory>(category: T, urlKey: ApiUrlKeys<T>, data = {}, id?: string, params: ApiUrlParams<T> = {}) => {
 const urlFunction = apiUrls[category][urlKey] as unknown as ApiUrlFunction;
  const url = urlFunction(id, ...Object.values(params));
  const response = await fetch(url, {
    method: 'PATCH',
    headers: defaultHeaders,
    credentials: 'include',
    body: JSON.stringify(data),
    ...params,
  });
  return response.json();
}

/** 
 * Makes a WebSocket connection to the specified API endpoint.
 * @param category - The category of the API endpoint.
 * @param urlKey - The specific endpoint within the category.
 * @param id - Optional identifier for the endpoint.
 * @param params - Additional parameters for the request.
 * @returns The WebSocket connection.
 * **/

export const apiWebSocket = <T extends ApiUrlCategory>(category: T, urlKey: ApiUrlKeys<T>, id?: string, params: ApiUrlParams<T> = {}) => {
  const urlFunction = apiUrls[category][urlKey] as unknown as ApiUrlFunction;
  const url = urlFunction(id, ...Object.values(params));
  console.log("url websocket",url);
  return new WebSocket(url);
};
