"use client";

import React, { useEffect, useRef, useState } from "react";
import { ScrollableContents } from "../shared/ScrolContents";
import { ChatIcon } from "../icons/Icons";
import { ChatContact } from "@/types/Chat";

interface ChatRoomProps {
  contact: ChatContact;
  currentUserId: number;
}

export const ChatRoom = ({ contact, currentUserId }: ChatRoomProps) => {
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  // const { chatMessages, sendChatMessage } = useChat();

  // const handleSendMessage = (e: React.FormEvent) => {
  //   e.preventDefault();
  //   if (!newMessage.trim()) return;

  //   sendChatMessage(newMessage);
  //   setNewMessage("");
  // };

  // useEffect(() => {
  //   messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  // }, [chatMessages]);

  const chatMessages = [
    {
      id: 1,
      senderId: 1,
      text: "Hello",
      timestamp: new Date().toISOString(),
    },
    {
      id: 2,
      senderId: 2,
      text: "Hi",
      timestamp: new Date().toISOString(),
    },
    { 
      id: 3, 
      senderId: 1, 
      text: "How are you?", 
      timestamp: new Date().toISOString() 
    },
    { 
      id: 4, 
      senderId: 2, 
      text: "I'm good, thanks", 
      timestamp: new Date().toISOString() 
    }
  ];

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-6 py-4 bg-[#3d3048] border-b border-[#58406b]">
        <h2 className="  text-lg text-white">Chatting with {contact.displayName}</h2>
        <span className="  text-lg text-white">{contact.displayName}</span>
      </div>

      <ScrollableContents className="flex-1 p-6 bg-[#34293d]">
        <div className="space-y-6">
          {chatMessages.map((message) => (
            <div key={message.id} className={`flex ${message.senderId === currentUserId ? "justify-end" : "justify-start"}`}>
              <div className={`flex items-start gap-3 max-w-[70%] ${message.senderId === currentUserId ? "flex-row-reverse" : ""}`}>
                <img
                  src={
                    message.senderId === currentUserId
                      ? "https://api.dicebear.com/6.x/pixel-art/svg?seed=current-user&backgroundColor=b6e3f4"
                      : contact.avatar
                  }
                  alt={message.senderId === currentUserId ? "You" : contact.displayName}
                  className="w-10 h-10 object-cover"
                />
                <div
                  className={`p-3 ${message.senderId === currentUserId ? "bg-[#282828] text-white" : "bg-[#3d3048] text-white"}`}
                >
                  <p className="  text-sm break-words">{message.text}</p>
                </div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </ScrollableContents>

      <div className="p-4 border-t border-[#58406b] flex gap-2 bg-[#34293d]">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Tap a little here...."
          className="flex-1 h-12 bg-[#3d3048] border border-[#58406b] px-4   text-sm text-white placeholder:text-white/60 focus:outline-none"
        />
        <button
          // onClick={handleSendMessage}
          className="px-6 bg-green  text-white   text-sm hover:opacity-90 transition-opacity flex items-center gap-2"
        >
          SEND
          <ChatIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};