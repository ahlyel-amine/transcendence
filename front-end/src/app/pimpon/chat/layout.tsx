"use client";
import React, { useEffect } from "react";
import { ChatList } from "@/components/chat/ChatList";
import { useState } from "react";
import { useChat } from "@/store/ChatStore";
import { useRouter } from "next/navigation";

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const { chatFriends, fetchChatFriends, activeChatRoomId } = useChat();
  const router = useRouter();
  useEffect(() => {
    fetchChatFriends();
  }, []);

  
  const selectChatUser = (contact:string) => {
    if (contact) {
      router.push(`/pimpon/chat/${contact}`);
    }
  };

  return (
    <div className="flex h-full w-full bg-background p-12 gap-8">
      <ChatList
        contacts={chatFriends}
        selectedContact={chatFriends.find((friend) => friend.username === activeChatRoomId) || null}
        onSelectContact={chatFriends => selectChatUser(chatFriends.username)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
      <div className="flex-1 bg-[#34293d] border-l border-[#58406b]">
        {/* {chatFriends.length === 0 ? (
          <div className="w-full h-full flex flex-col items-center justify-center">
            <p className="text-lg text-white/60">No chats found</p>
            <button className="mt-4 px-4 py-2 bg-[#58406b] text-white hover:bg-[#6a4c80] transition-colors">
              Create New Conversation
            </button>
          </div>
        ) : !selectChatUser ? (
          <div className="w-full h-full flex flex-col items-center justify-center">
            <p className="text-lg text-white/60">Select a chat to start messaging</p>
          </div>
        ) : ( */}
          {children}
        {/* )} */}
      </div>
    </div>
  );
}