import { atom, useAtom } from 'jotai';

/**
 * Atom to store the global loading state.
 * - `true`: An operation is in progress.
 * - `false`: No operation is in progress.
 * 
 * @example :
 * const [loading, setLoading] = useAtom(loadingAtom);
 * 
 * @returns {boolean} The global loading state.
 */
const loadingAtom = atom<boolean>(false);

/**
 * Custom hook to manage the global loading state.
 * 
 * @returns {Object} An object containing:
 * - `isLoading`: The current loading state.
 * - `startLoading`: Function to set the loading state to `true`.
 * - `stopLoading`: Function to set the loading state to `false`.
 */
export function useLoading() {
  const [isLoading, setLoading] = useAtom(loadingAtom);


  /** 
   * 
   * This function is used to set the loading state to `true`.
   * 
   * **/
  const startLoading = () => setLoading(true);


    /** 
     * 
     * This function is used to set the loading state to `false`.
     * 
     * **/
  const stopLoading = () => setLoading(false);

  return {
    isLoading,
    startLoading,
    stopLoading,
  };
}