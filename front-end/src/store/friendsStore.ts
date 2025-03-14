import { atom, useAtom } from 'jotai';
import { apiGet, apiPost, apiPut, apiDelete } from '@/app/utils/actions/apiActions';


/**
 *
 * This atom is used to store the friends list of the user.
 * It is initialized with an empty array.
 * 
 * @returns {Array} The friends list of the user. 
**/
const friendsListAtom = atom<any[]>([]);

/**
 *
 * This atom is used to store the blocked friends list of the user.
 * It is initialized with an empty array.
 * 
 * @returns {Array} The blocked friends list of the user.
 * **/
const blockedFriendsListAtom = atom<any[]>([]);

/**
 *
 * This atom is used to store the received friend requests of the user.
 * It is initialized with an empty array.
 * 
 * @returns {Array} The received friend requests of the user.
 * **/
const receivedFriendRequestsAtom = atom<any[]>([]);

/**
 *
 * This atom is used to store the sent friend requests of the user.
 * It is initialized with an empty array.
 * 
 * @returns {Array} The sent friend requests of the user.
 * **/
const sentFriendRequestsAtom = atom<any[]>([]);



/** 
 * This hook is used to handle user friends.
 * It provides functions to get friends, blocked friends, received friend requests, sent friend requests, send friend request, accept friend request, reject friend request, block friend, and unblock friend.
 * 
 * @example
 * const {getFriends} = useFriends();
 * 
 * <Button onClick={getFriends} />
 *  
 * @returns {Object} An object containing the friends list, blocked friends list, received friend requests, sent friend requests, and functions to handle user friends.
**/
export function useFriends() {
  const [friendsList, setFriendsList] = useAtom(friendsListAtom);
  const [blockedFriendsList, setBlockedFriendsList] = useAtom(blockedFriendsListAtom);
  const [receivedFriendRequests, setReceivedFriendRequests] = useAtom(receivedFriendRequestsAtom);
  const [sentFriendRequests, setSentFriendRequests] = useAtom(sentFriendRequestsAtom);



  /** 
   * This function is used to get the friends list of the user.
   * 
   * @returns {Array}
   *  
   * **/
  const getFriends = async () => {
    try {
      const friends = await apiGet('friends', 'getFriends');
      setFriendsList(friends);
      return friends;
    } catch (error) {
      console.error('Get friends error:', error);
      return [];
    }
  };


  /** 
   * This function is used to get the blocked friends list of the user.
   * 
   * @returns {Array}
   *  
   * **/
  const getBlockedFriends = async () => {
    try {
      const blockedFriends = await apiGet('friends', 'getBlockedFriends');
      setBlockedFriendsList(blockedFriends);
      return blockedFriends;
    } catch (error) {
      console.error('Get blocked friends error:', error);
      return [];
    }
  };


  /** 
   * This function is used to get the received friend requests of the user.
   * 
   * @returns {Array}
   *  
   * **/
  const getReceivedFriendRequests = async () => {
    try {
      const receivedRequests = await apiGet('friends', 'getReceivedFriendRequests');
      setReceivedFriendRequests(receivedRequests);
      return receivedRequests;
    } catch (error) {
      console.error('Get received friend requests error:', error);
      return [];
    }
  };


  /** 
   * This function is used to get the sent friend requests of the user.
   * 
   * @returns {Array}
   *  
   * **/
  const getSentFriendRequests = async () => {
    try {
      const sentRequests = await apiGet('friends', 'getSentFriendRequests');
      setSentFriendRequests(sentRequests);
      return sentRequests;
    } catch (error) {
      console.error('Get sent friend requests error:', error);
      return [];
    }
  };


  /** 
   * This function is used to send a friend request to a user.
   * 
   * @param {string} id The id of the user to send the friend request to.
   * @returns {Object} An object containing the success status and an error message if the request fails to send.
   * 
   * **/

  const sendFriendRequest = async (id: string) => {
    try {
      const result = await apiPost('friends', 'sendFriendRequest', {}, id);
      await getSentFriendRequests();
      return { success: true, result };
    } catch (error) {
      console.error('Send friend request error:', error);
      return { success: false, error: 'Failed to send friend request' };
    }
  };


  /** 
   * This function is used to accept a friend request.
   * 
   * @param {string} id The id of the friend request to accept.
   * @returns {Object} An object containing the success status and an error message if the request fails to accept.
   * 
   * **/
  const acceptFriendRequest = async (id: string) => {
    try {
      const result = await apiPost('friends', 'acceptFriendRequest', {}, id);
      await getFriends();
      await getReceivedFriendRequests();
      return { success: true, result };
    } catch (error) {
      console.error('Accept friend request error:', error);
      return { success: false, error: 'Failed to accept friend request' };
    }
  };


  /** 
   * This function is used to reject a friend request.
   * 
   * @param {string} id The id of the friend request to reject.
   * @returns {Object} An object containing the success status and an error message if the request fails to reject.
   *    
   * **/

  const rejectFriendRequest = async (id: string) => {
    try {
      const result = await apiDelete('friends', 'deleteFriendRequest', id);
      //TODO strigfy() the response
      await getReceivedFriendRequests();
      return { success: true, result };
    } catch (error) {
      console.error('Reject friend request error:', error);
      return { success: false, error: 'Failed to reject friend request' };
    }
  };


  /** 
   * This function is used to block a friend.
   * 
   * @param {string} id The id of the friend to block.
   * @returns {Object} An object containing the success status and an error message if the request fails to block.
   * 
   * **/
  const blockFriend = async (id: string) => {
    try {
      const result = await apiPost('friends', 'blockFriend', {}, id);
      await getFriends();
      await getBlockedFriends();
      return { success: true, result };
    } catch (error) {
      console.error('Block friend error:', error);
      return { success: false, error: 'Failed to block friend' };
    }
  };


  /** 
   * This function is used to unblock a friend.
   * 
   * @param {string} id The id of the friend to unblock.
   * @returns {Object} An object containing the success status and an error message if the request fails to unblock.
   *  
   * **/
  const unblockFriend = async (id: string) => {
    try {
      const result = await apiPost('friends', 'unblockUser', {}, id);
      await getBlockedFriends();
      return { success: true, result };
    } catch (error) {
      console.error('Unblock friend error:', error);
      return { success: false, error: 'Failed to unblock friend' };
    }
  };

  return {
    friendsList,
    blockedFriendsList,
    receivedFriendRequests,
    sentFriendRequests,
    getFriends,
    getBlockedFriends,
    getReceivedFriendRequests,
    getSentFriendRequests,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    blockFriend,
    unblockFriend,
  };
}

