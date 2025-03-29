import { Friendship } from "@/types/Friendship";
import React, { forwardRef } from "react";
import { CancelIcon, ChatIcon } from "../icons/Icons";
import Avatar from "../shared/Avatar";
import { ButtonCard } from "../buttons/Iconbutton";
import { Card } from "../shared/Card";
import { useProfile } from "@/store/profileStore";

interface FriendsModalProps {
  isOpen: boolean;
  onClose: () => void;
  friendsList: Friendship[];
  onSelectFriend: (username: string) => void;
}

const FriendsModal = forwardRef<HTMLDivElement, FriendsModalProps>(
  ({ isOpen, onClose, friendsList, onSelectFriend }, ref) => {
    if (!isOpen) return null;
    const { userProfile } = useProfile();
    return (
      <div className="  w-full h-full bg-transparent flex z-50">
        <div
          ref={ref}
          className="bg-[#34293d]   shadow-xl w-full max-w-md p-6 border border-[#58406b]"
        >
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-white">Start a New Chat</h2>
            <button
              onClick={onClose}
              className="text-white/70 hover:text-white"
            >
              <CancelIcon className="w-6 h-6" color="white" />
            </button>
          </div>

          <div className="max-h-[400px] overflow-y-auto w-full">
            {friendsList.length === 0 ? (
              <p className="text-center text-white/60 py-8">No friends found</p>
            ) : (
              <ul className="space-y-2 w-full ">
                {friendsList.map((friend) => (
                  <Card
                    key={friend.created}
                    className="p-6 flex justify-between items-center   hover:bg-[#443a4e] transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar
                        size="md"
                        avatar={
                          friend.creator !== userProfile?.username
                            ? friend.creator
                            : friend.friend
                        }
                        showBorder={true}
                        borderClassName="border-2 border-[#58406b]"
                      />
                      <span className="text-white">{
                          friend.creator !== userProfile?.username
                            ? friend.creator
                            : friend.friend
                        }</span>
                    </div>
                    <ButtonCard
                      icon={ChatIcon}
                      size="lg"
                      className="bg-blue"
                      onClick={() => onSelectFriend(friend.friend)}
                    >
                      Chat
                    </ButtonCard>
                  </Card>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    );
  }
);

FriendsModal.displayName = "FriendsModal";

export default FriendsModal;
