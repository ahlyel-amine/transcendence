"use client";
import React, { useState } from "react";
import RequestItem from "./RequestItem";
import { FriendItem } from "./FriendItem";
import { Card } from "@/components/shared/Card";
import { useFriends } from "@/store/friendsStore";
import moment from "moment";
import { useProfile } from "@/store/profileStore";

function FriendRequestsContainer() {
  const { friendsList, sentFriendRequests, receivedFriendRequests } = useFriends();
  
  const [activeTab, setActiveTab] = useState<"incoming" | "outgoing">(
    "incoming"
  );

const {userProfile} = useProfile();

  const handleToggle = () => {
    setActiveTab(activeTab === "incoming" ? "outgoing" : "incoming");
  };

  const isActive = activeTab === "outgoing";

  return (
    <div className="flex flex-col h-full border-background border-4 gap-4">
      {/* Friend Requests Section */}
      <Card top={true} className=" bg-wine">
        <div className="p-6">
          <h2 className="text-2xl text-white mb-4">Friend Requests</h2>

          {/* Toggle Switch instead of Tabs */}
          <div className="flex items-center justify-center gap-3 mb-4">
            <span
              className={`text-sm ${
                activeTab === "incoming" ? "text-white" : "text-white/60"
              }`}
            >
              Incoming
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={isActive}
              onClick={handleToggle}
              className="flex overflow-hidden flex-col justify-center items-start self-stretch p-1 my-auto bg-zinc-700 shadow-[0px_2px_0px_rgba(255,255,255,0.25)] w-[54px]  cursor-pointer"
            >
              <div
                className={`flex shrink-0 bg-slate-200 h-[21px] w-[21px]  transition-transform duration-200 ease-in-out ${
                  isActive ? "transform translate-x-[24px]" : ""
                }`}
              />
            </button>
            <span
              className={`text-sm ${
                activeTab === "outgoing" ? "text-white" : "text-white/60"
              }`}
            >
              Outgoing
            </span>
          </div>
        </div>

        {/* Requests List */}
        {activeTab === "outgoing" && (
          <Card top className="space-y-[2px]">
            {sentFriendRequests.length > 0 ? (
              sentFriendRequests.map((request) => (
                <RequestItem
                  key={request.created}
                  name={ request.creator !== userProfile?.username ? request.creator: request.friend }
                  time={moment(request.created).fromNow()}
                  type={"outgoing"}
                />
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-12 w-12 text-white/40 mb-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                <p className="text-white/70">
                  You haven't sent any friend requests yet
                </p>
                <p className="text-white/50 text-sm mt-1">
                  Find new friends in the community
                </p>
              </div>
            )}
          </Card>
        )}

        {/* Incoming Requests List */}
        {activeTab === "incoming" && (
          <Card top className="space-y-[2px]">
            {receivedFriendRequests.length > 0 ? (
              receivedFriendRequests.map((request) => (
                <RequestItem
                  key={request.created}
                  name={request.creator}
                  time={moment(request.created).fromNow()}
                  type={"incoming"}
                />
              ))
            ) : (
              <div className="flex flex-col  items-center justify-center py-8 px-4 text-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-12 w-12 text-white/40 mb-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                  />
                </svg>
                <p className="text-white/70">No incoming friend requests</p>
                <p className="text-white/50 text-sm mt-1">
                  When someone adds you, it will appear here
                </p>
              </div>
            )}
          </Card>
        )}
      </Card>
      <Card top={true} className="flex-1 bg-wine">
        {/* Friends Section */}
        <div className="p-6">
          <h2 className="text-2xl text-white mb-4">Friends</h2>
        </div>
        <div className="space-y-[2px]">
          {friendsList.length > 0 ? (
            friendsList.map((friend) => (
              <FriendItem
                key={friend.created}
                //if friend.creator is not the userProfile username, then friend.friend is the username
                name={ friend.creator !== userProfile?.username ? friend.creator: friend.friend }
              />
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-12 w-12 text-white/40 mb-2"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                />
              </svg>
              <p className="text-white/70">No friends added yet</p>
              <p className="text-white/50 text-sm mt-1">
                Send friend requests to connect with others
              </p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

export default FriendRequestsContainer;
