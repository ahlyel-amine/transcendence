"use client";

import React  from "react";
import { ChatRoom } from "@/components/chat/ChatRoom";
import { useProfile } from '@/store/profileStore';

// Mock contacts data
const MOCK_CONTACTS = [
  {
    userId: 1,
    name: "John Doe",
    displayName: "John",
    avatar: "/path/to/avatar1.png",
    lastMessage: "Hey there!",
    timestamp: "2023-10-01T12:00:00Z",
    status: "online" as "online" | "offline" | "away",
  },
  {
    userId: 2,
    name: "Jane Smith",
    displayName: "Jane",
    avatar: "/path/to/avatar2.png",
    lastMessage: "Hello!",
    timestamp: "2023-10-01T12:05:00Z",
    status: "offline" as "online" | "offline" | "away",
  },
];

const ChatRoomPage: React.FC<{ params: Promise<{ id: string }> }> = ({ params }) => {

  const unwrappedParams = React.use(params);
  
  const {userProfile} = useProfile();
  const contact = MOCK_CONTACTS.find((c) => c.userId.toString() === unwrappedParams.id);
  const currentUserId = userProfile?.user;
  if (!contact || !currentUserId) {
    return <div>Chat not found</div>;
  }

  return <ChatRoom contact={contact} currentUserId={currentUserId} />;
}

export default ChatRoomPage;