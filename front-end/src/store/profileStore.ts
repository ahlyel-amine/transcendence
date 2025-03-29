import { atom, useAtom } from 'jotai';
import { apiGet, apiPut, apiDelete, apiPatch, apiPost } from '@/app/utils/actions/apiActions';
import { useCallback, useEffect } from 'react';
import UserProfile from '@/types/UserProfile';

/**
  * this is the user profile interface that defines the shape of the user profile object.
  * 
  * @typedef {Object} UserProfile
  * @property {number} user The user id.
  * @property {number} win_streak The win streak of the user.
  * @property {string} display_name The display name of the user.
  * @property {string} avatar The avatar of the user.
  * @property {number} xp The experience points of the user.
  * @property {number} level The level of the user.
  * @property {string} rank The rank of the user.
  * @property {string} xp_progress The experience points progress of the user.
  * @property {string} xp_to_next_level The experience points to next level of the user.
 **/


/**
 * This atom is used to store the user profile object.
 * It is initialized with a value of null, which means the user profile is not loaded.
 * 
 * @returns {UserProfile | null} The user profile object. 
 **/
const userProfileAtom = atom<UserProfile | null>(null);



/**
 * This hook is used to handle user profile.
 * It provides functions to fetch user profile, update user profile, delete user profile, and list all profiles.
 * 
 * @example
 * const {userProfile, fetchUserProfile} = useProfile();
 *
 * <Button onClick={fetchUserProfile} />
 * 
 * @returns {Object} An object containing the user profile and functions to handle user profile.
 **/

export function useProfile() {

  const [userProfile, setUserProfile] = useAtom(userProfileAtom);



  /**
   * This function is used to fetch the user profile.
   * 
   * @returns {UserProfile | null}
   * **/
  const fetchUserProfile = async () => {
    try {
      const profile = await apiGet('profile', 'getProfile');
      setUserProfile(profile);
      return profile;
    } catch (error) {
      console.error('Fetch user profile error:', error);
      return null;
    }
  };


  /**
   * This function is used to update the user profile.
   * 
   * @param {Partial<UserProfile>} profileData The profile data to update.
   * @example 
   * <Button onClick={() => updateUserProfile({display_name: 'New Name'})} />
   * 
   * @returns {Object} An object containing the success status and an error message if the update fails.
   * **/
  const updateUserProfile = async (profileData: Partial<UserProfile>) => {
    try {
      const updatedProfile = await apiPut('profile', 'updateProfile', profileData);
      if (updatedProfile)
      {
        setUserProfile(updatedProfile);
        return { success: true, profile: updatedProfile };
      }
      else
      {
        return { success: false, error: updatedProfile.error || 'Failed to update profile' };
      }
    } catch (error) {
      console.error('Update user profile error:', error);
      return { success: false, error: 'Failed to update profile' };
    }
  };

/**
 * This function is used to upload the user avatar.
 * 
 * @param {File} avatar The avatar file to upload.
 * @example
 * <Button onClick={() => uploadAvatar(avatar)} />
 *
 * @returns {Object} An object containing the success status and an error message if the upload fails.
 * **/
const uploadAvatar = async (avatar: File) => {
  try {
    // Create a FormData object and append the avatar
    const formData = new FormData();
    formData.append('avatar', avatar);
    
    // Send FormData using POST request as a file
    const response = await apiPost("profile","updateAvatar",formData)
        
    if (response) {
      // Refresh user profile to get the updated avatar URL
      await fetchUserProfile();
      return { success: true, profile: response };
    } else {
      console.error('Upload avatar error:', response);
      return { 
        success: false, 
        error: response.message || response.detail || 'Failed to update avatar' 
      };
    }
  } catch (error) {
    console.error('Upload avatar error:', error);
    return { success: false, error: 'Failed to upload avatar' };
  }
};
  /**
   * This function is used to delete the user profile.
   * 
   * @returns {Object} An object containing the success status and an error message if the delete fails.
   * 
   * **/
  const deleteUserProfile = async () => {
    try {
      await apiDelete('profile', 'deleteProfile');
      //TODO strigfy() the response
      setUserProfile(null);
      return { success: true };
    } catch (error) {
      console.error('Delete user profile error:', error);
      return { success: false, error: 'Failed to delete profile' };
    }
  };


  /**
   * This function is used to list all profiles in the database.
   *
   * @returns {Object} An object containing the success status and an error message if the list fails.
   * 
   * **/
  const listAllProfiles = useCallback(async () => {
    try {
      const profiles = await apiGet('profile', 'listAllProfiles');
      return { success: true, profiles };
    } catch (error) {
      console.error('List all profiles error:', error);
      return { success: false, error: 'Failed to list profiles' };
    }
  }, []);


/**
 * This function is used to get a specific user profile by id.
 *  
 * @param {string} username The user username.
 * @returns {UserProfile | null} The user profile object.
 *  
 * **/
const getUserProfileById = useCallback(async (username: string) => {
  try {
    const profile = await apiGet('profile', 'getSpecificProfile', username);
    if (profile.username)
    {
      return { success: true, profile };
    }
    else
    {
      return { success: false, error: profile.error || 'Failed to get profile' };
    }
  } catch (error) {
    console.error('Fetch user profile error:', error);
    return null;
  }
}, []);


const searchProfile = useCallback(async (searchTerm: string) => {
  try {
    const profiles = await apiGet('profile', 'listAllProfiles', searchTerm);
    return { success: true, profiles };
  } catch (error) {
    console.error('Search profile error:', error);
    return { success: false, error: 'Failed to search profiles' };
  }
}, []);

  return {
    userProfile,
    uploadAvatar,
    fetchUserProfile,
    updateUserProfile,
    deleteUserProfile,
    listAllProfiles,
    getUserProfileById,
    searchProfile,
    
  };
}

