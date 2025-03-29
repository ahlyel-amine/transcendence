"use client";
import React, { useEffect } from "react";
import { ChatRoom } from "@/components/chat/ChatRoom";
import { useProfile } from '@/store/profileStore';
import { useChat } from '@/store/ChatStore';
import { ChatFriend } from "@/types/Chat";
import { get } from "http";
import { showErrorToast } from "@/app/utils/actions/toastActions";
import { useRouter } from "next/navigation";


const ChatRoomPage: React.FC<{ params: Promise<{ id: string }> }> = ({ params }) => {
  const { userProfile } = useProfile();
  const { 
    messages, 
    sendMessage, 
    activeChatRoomId, 
    setActiveRoom, 
    fetchMessages, 
    initChatWebSocket 
  } = useChat();
  const router = useRouter();
  const currentUserId = userProfile?.username;
  const paramsId = React.use(params);
  const {getUserProfileById } = useProfile();

  
  useEffect(() => {
    if (paramsId.id && paramsId.id !== activeChatRoomId) {
      // Set the active room first
      getUserProfileById(paramsId.id).then((response) => {
        if (!response?.success) {
          router.push('/pimpon/profiles/' + paramsId.id);
          return null;
        }
        setActiveRoom(paramsId.id);
        
      
        // Initialize WebSocket connection for this room
        // initChatWebSocket(paramsId.id).then(() => {
          // After connection is established, fetch message history
        fetchMessages(paramsId.id);
        // }).catch(error => {
        //   console.error("Failed to initialize chat connection:", error);
        // });
      });
    }
  }, [paramsId.id, activeChatRoomId, setActiveRoom, initChatWebSocket, fetchMessages]);

  if (!currentUserId) {
    return <div>Loading...</div>;
  }

  return (
    <ChatRoom 
      contact={{ username: paramsId.id, avatar: "https://api.dicebear.com/6.x/pixel-art/svg?seed=current-user&backgroundColor=b6e3f4" } as ChatFriend}
      currentUserId={currentUserId}
      messages={messages}
      onSendMessage={sendMessage}
    />
  );
}

export default ChatRoomPage;