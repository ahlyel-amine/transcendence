"use client";
import React, { useEffect } from "react";
import { useChat } from "@/store/chatStore";
import { ChatList } from "@/components/chat/ChatList";
import { useFakeChats } from "@/store/Fake/chat"; // Import the fake chat hook

import { useState } from "react";

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  // const { chatUsers, fetchChatUsers, selectedChatUser, selectChatUser } = useChat();//use it for real data
  const { chatUsers, fetchChatUsers, selectedChatUser, selectChatUser } = useFakeChats();

  useEffect(() => {
    fetchChatUsers();
  }, [fetchChatUsers]);

  if (chatUsers.length === 0) {
    return (
      <div className="w-full bg-[#34293d] flex flex-col items-center justify-center">
        <p className="  text-lg text-white/60">No chats found</p>
        <button className="mt-4 px-4 py-2 bg-[#58406b] text-white  ">Create New Conversation</button>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full bg-background p-12">
      <ChatList
        contacts={chatUsers}
        selectedContact={selectedChatUser}
        onSelectContact={selectChatUser}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
      <div className="flex-1 bg-[#34293d] border-l border-[#58406b]">{children}</div>
    </div>
  );
}