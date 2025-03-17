import { AddFriendIcon, CancelFriendIcon, PendingIcon } from "@/components/icons/Icons";
import ConfirmationModal from "@/components/shared/ConfirmationModal";
import { useFriends } from "@/store/friendsStore";
import UserProfile from "@/types/UserProfile";
import React, { useEffect, useState } from "react";

interface FriendsButtonProps {
  profile: UserProfile;
}

function FriendsButton({ profile }: FriendsButtonProps) {
  const {
    checkIfAlreadySentRequest,
    sendFriendRequest,
    checkIfReceivedRequest,
    rejectFriendRequest,
    acceptFriendRequest,
    checkIfAreFriends,
  } = useFriends();

  const [isFriend, setIsFriend] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [isReceived, setIsReceived] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    setIsFriend(checkIfAreFriends(profile.username));
    setIsSent(checkIfAlreadySentRequest(profile.username));
    setIsReceived(checkIfReceivedRequest(profile.username));
  }, [profile.username, checkIfAreFriends, checkIfAlreadySentRequest, checkIfReceivedRequest]);

  const handleFriend = async () => {
    if (isLoading) return;

    setIsLoading(true);
    try {
      if (isFriend) {
        setIsModalOpen(true);
      } else if (isReceived) {
        await acceptFriendRequest(profile.username);
        setIsReceived(false);
        setIsFriend(true);
      } else if (isSent) {
        await rejectFriendRequest(profile.username);
        setIsSent(false);
      } else {
        await sendFriendRequest(profile.username);
        setIsSent(true);
      }
    } catch (error) {
      console.error("Error handling friend request:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnfriendConfirm = async () => {
    setIsLoading(true);
    try {
      await rejectFriendRequest(profile.username);
      setIsFriend(false);
    } catch (error) {
      console.error("Error unfriending:", error);
    } finally {
      setIsLoading(false);
      setIsModalOpen(false);
    }
  };

  return (
    <>
      <ConfirmationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleUnfriendConfirm}
        title="Unfriend Confirmation"
        message="Are you sure you want to unfriend this user?"
      />

      <button
        className="bg-green h-16 w-16 flex justify-center items-center"
        onClick={handleFriend}
        disabled={isLoading}
      >
        {isLoading ? (
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-white"></div>
        ) : isFriend ? (
          <CancelFriendIcon height={38} width={38} />
        ) : isSent || isReceived ? (
          <PendingIcon height={38} width={38} />
        ) : (
          <AddFriendIcon height={38} width={38} />
        )}
      </button>
    </>
  );
}

export default FriendsButton;