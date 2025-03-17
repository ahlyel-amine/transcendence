import { atom, useAtom } from 'jotai';
import { apiGet, apiPost, apiDelete } from '@/app/utils/actions/apiActions';

interface Friendship {
  created: string; 
  creator: string; 
  friend: string; 
}

const friendsListAtom = atom<Friendship[]>([]);
const blockedFriendsListAtom = atom<Friendship[]>([]);
const receivedFriendRequestsAtom = atom<Friendship[]>([]);
const sentFriendRequestsAtom = atom<Friendship[]>([]);

export function useFriends() {
  const [friendsList, setFriendsList] = useAtom(friendsListAtom);
  const [blockedFriendsList, setBlockedFriendsList] = useAtom(blockedFriendsListAtom);
  const [receivedFriendRequests, setReceivedFriendRequests] = useAtom(receivedFriendRequestsAtom);
  const [sentFriendRequests, setSentFriendRequests] = useAtom(sentFriendRequestsAtom);

  const getFriends = async () => {
    try {
      const friends: Friendship[] = await apiGet('friends', 'getFriends');
      setFriendsList(friends);
      return friends;
    } catch (error) {
      console.error('Get friends error:', error);
      return [];
    }
  };

  const getBlockedFriends = async () => {
    try {
      const blockedFriends: Friendship[] = await apiGet('friends', 'getBlockedFriends');
      setBlockedFriendsList(blockedFriends);
      return blockedFriends;
    } catch (error) {
      console.error('Get blocked friends error:', error);
      return [];
    }
  };

  const getReceivedFriendRequests = async () => {
    try {
      const receivedRequests: Friendship[] = await apiGet('friends', 'getReceivedFriendRequests');
      setReceivedFriendRequests(receivedRequests);
      return receivedRequests;
    } catch (error) {
      console.error('Get received friend requests error:', error);
      return [];
    }
  };

  const getSentFriendRequests = async () => {
    try {
      const sentRequests: Friendship[] = await apiGet('friends', 'getSentFriendRequests');
      setSentFriendRequests(sentRequests);
      return sentRequests;
    } catch (error) {
      console.error('Get sent friend requests error:', error);
      return [];
    }
  };

  const sendFriendRequest = async (username: string) => {
    try {
      const result = await apiPost('friends', 'sendFriendRequest', {}, username);
      await getSentFriendRequests();
      return { success: true, result };
    } catch (error) {
      console.error('Send friend request error:', error);
      return { success: false, error: 'Failed to send friend request' };
    }
  };

  const acceptFriendRequest = async (username: string) => {
    try {
      const result = await apiPost('friends', 'acceptFriendRequest', {}, username);
      await getFriends();
      await getReceivedFriendRequests();
      return { success: true, result };
    } catch (error) {
      console.error('Accept friend request error:', error);
      return { success: false, error: 'Failed to accept friend request' };
    }
  };

  const rejectFriendRequest = async (username: string) => {
    try {
      const result = await apiDelete('friends', 'deleteFriendRequest', username);
      await getFriends();
      await getReceivedFriendRequests();
      return { success: true, result };
    } catch (error) {
      console.error('Reject friend request error:', error);
      return { success: false, error: 'Failed to reject friend request' };
    }
  };

  const blockFriend = async (username: string) => {
    try {
      const result = await apiPost('friends', 'blockFriend', {}, username);
      await getFriends();
      await getBlockedFriends();
      return { success: true, result };
    } catch (error) {
      console.error('Block friend error:', error);
      return { success: false, error: 'Failed to block friend' };
    }
  };

  const unblockFriend = async (username: string) => {
    try {
      const result = await apiPost('friends', 'unblockUser', {}, username);
      await getBlockedFriends();
      return { success: true, result };
    } catch (error) {
      console.error('Unblock friend error:', error);
      return { success: false, error: 'Failed to unblock friend' };
    }
  };

  const checkIfAlreadySentRequest = (username: string) =>
    sentFriendRequests.some((request) => request.friend === username);

  const checkIfReceivedRequest = (username: string) =>
    receivedFriendRequests.some((request) => request.creator === username);

  const checkIfAreFriends = (username: string) =>
    friendsList.some((friendship) => friendship.friend === username || friendship.creator === username);

  const getAllData = async () => {
    await getFriends();
    await getBlockedFriends();
    await getReceivedFriendRequests();
    await getSentFriendRequests();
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
    checkIfAlreadySentRequest,
    checkIfReceivedRequest,
    checkIfAreFriends,
    getAllData,
  };
}