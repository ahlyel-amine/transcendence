import React, { useEffect, useRef, useState } from "react";
import { ScrollableContents } from "../shared/ScrolContents";
import MessageBubble from "./MessageBubble";
import { ChatFriend } from "@/types/Chat";
import { useChat } from "@/store/ChatStore";
import InfiniteScroll from "../shared/InfiniteScroll";
import { AddFriendIcon, BlockIcon, ChatIcon } from "../icons/Icons";
import FriendsButton from "../profile/graph/friends/FriendsButton";
import UserProfile from "@/types/UserProfile";

interface ChatRoomProps {
  contact: ChatFriend;
  currentUserId: string;
  messages: any[]; // Use proper type from your store
  onSendMessage: (content: string) => void;
  onLoadMoreMessages?: () => void;
  hasMoreMessages?: boolean;
  onAddFriend?: () => void;
  onBlockUser?: () => void;
  onViewProfile?: () => void;
}

export const ChatRoom = ({ 
  contact, 
  currentUserId, 
  messages, 
  onSendMessage,
  onLoadMoreMessages = () => {},
  hasMoreMessages = false,
  onAddFriend = () => {},
  onBlockUser = () => {},
  onViewProfile = () => {}
}: ChatRoomProps) => {
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const {initChatWebSocket,activeChatRoomId,fetchMessages, sendMessage} = useChat();
  const [initialScrollDone, setInitialScrollDone] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    sendMessage(newMessage);
    // onSendMessage(newMessage);
    setNewMessage("");
  };

  useEffect(() => {
    // Only initialize if the active room ID doesn't match the contact
    if (activeChatRoomId !== contact.username) {
      initChatWebSocket(contact.username)
    }
  }, [contact.username, activeChatRoomId, initChatWebSocket]);

  useEffect(() => {
    if (!initialScrollDone && messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: "auto" });
      setInitialScrollDone(true);
    } else if (initialScrollDone) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, initialScrollDone]);

  const renderMessage = (message: any) => (
    <MessageBubble 
      key={message.id || message.timestamp}
      message={message.content}
      alignment={message.reciever === currentUserId ? "right" : "left"}
      avatar={
        message.reciever === currentUserId
          ? currentUserId
          : message.sender
      }
    />
  );

  return (
    <div className="flex h-full">
      <div className="flex flex-col h-full flex-1">
        <div className="flex items-center justify-between px-6 py-4 bg-[#3d3048] border-b border-[#58406b]">
          <h2 className="text-lg text-white">Chatting with {contact.username}</h2>
          <button 
            onClick={() => setShowSidebar(!showSidebar)}
            className="text-white p-2 rounded hover:bg-[#58406b] transition-colors" >
            {showSidebar ? 'Hide Profile' : 'View Profile'}
          </button>
        </div>

        <div className="flex-1 bg-[#483855]">
          <InfiniteScroll
            items={messages}
            renderItem={renderMessage}
            onLoadMore={onLoadMoreMessages}
            hasMore={hasMoreMessages}
            isReversed={true}
            className="p-6 space-y-6 h-[820px] overflow-y-auto"
          />
          <div ref={messagesEndRef} />
        </div>

        {contact?.last_message?.is_blocked ? (
          <div className="p-4 border-t border-[#58406b] bg-[#34293d]">
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
              <p className="text-xl flex items-center justify-center">
                <span className="mr-2">🎮</span>
                Game over for this friendship match! 
                <span className="ml-2">👾</span>
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSendMessage} className="p-4 border-t border-[#58406b] flex gap-2 bg-[#34293d]">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Tap a little here...."
              className="flex-1 h-12 bg-[#3d3048] border border-[#58406b] px-4 text-sm text-white placeholder:text-white/60 focus:outline-none"
            />
            <button
              type="submit"
              className="px-6 bg-green text-white text-sm hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              SEND
              <ChatIcon className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>

      {showSidebar && (
        <div className="w-64 bg-[#3d3048] border-l border-[#58406b] flex flex-col">
          <div className="p-4 flex flex-col items-center border-b border-[#58406b]">
            <img 
              src={contact.avatar} 
              alt={contact.username}
              className="w-24 h-24 rounded-full mb-3"
            />
            <h3 className="text-white text-lg font-medium">{contact.username}</h3>
            {/* <p className="text-white/60 text-sm">{contact.status || "Online"}</p> */}
          </div>

          <div className="p-4 flex flex-col gap-3">
            <button 
              onClick={onViewProfile}
              className="flex items-center gap-2 px-4 py-2 bg-[#58406b] text-white rounded hover:bg-[#6a4c7d] transition-colors"
            >
              {/* <UserIcon className="w-5 h-5" /> */}
              <FriendsButton profile={{
                avatar: contact.avatar,
                username: contact.username
              } as UserProfile}
              />
              View Profile
            </button>
            
            <button 
              onClick={onAddFriend}
              className="flex items-center gap-2 px-4 py-2 bg-[#4a9e5c] text-white rounded hover:bg-[#3d8a4e] transition-colors"
            >
              <FriendsButton profile={{
                avatar: contact.avatar,
                username: contact.username 
              } as UserProfile}
              />
              Add Friend
            </button>
            
            <button 
              onClick={onBlockUser}
              className="flex items-center gap-2 px-4 py-2 bg-[#9e4a4a] text-white rounded hover:bg-[#8a3d3d] transition-colors"
            >
              <BlockIcon className="w-5 h-5" />
              Block User
            </button>
          </div>
        </div>
      )}
    </div>
  );
};