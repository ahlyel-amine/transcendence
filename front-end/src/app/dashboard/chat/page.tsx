'use client';

import React, { useState } from 'react';
import ChatList from '@/components/chat/ChatList';
import ChatInput from '@/components/chat/ChatInput';
import MessageThread from '@/components/chat/MessageThread';

const ChatPage: React.FC = () => {
  const [message, setMessage] = useState('');
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const handleSend = (message: string) => {
    console.log('Sending message:', message);
    setMessage('');
  };

  return (
    <div className="w-full h-screen bg-background">
      {/* Main Container */}
      <div className="flex flex-col lg:flex-row h-full">
        {/* Chat List (Hidden on small screens, visible on medium and larger screens) */}
        <div className="w-full lg:w-80 bg-background border-r border-purple lg:block">
          <ChatList />
        </div>

        {/* Chat Window */}
        <div className="flex-1 flex flex-col bg-wine">
          {/* Chat Header */}
          <div className="h-16 bg-background border-b border-purple px-4 flex items-center justify-between">
            <h1 className="text-foreground font-pixel">Chatting with ylyoussf</h1>
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="lg:hidden text-foreground font-pixel"
            >
              Profile
            </button>
          </div>

          {/* Message Thread */}
          <MessageThread />

          {/* Chat Input */}
          <div className="p-4 bg-background border-t border-purple">
            <ChatInput onSend={handleSend} value={message} onChange={setMessage} />
          </div>
        </div>

        {/* User Details (Hidden on small and medium screens, visible on large screens) */}
        <div
          className={`${
            isProfileOpen ? 'block' : 'hidden'
          } lg:block w-full lg:w-64 bg-background border-l border-purple p-4`}
        >
          <h2 className="text-foreground font-pixel mb-4">Youssef Lyoussfi</h2>
          {/* Add user details here */}
        </div>
      </div>
    </div>
  );
};

export default ChatPage;