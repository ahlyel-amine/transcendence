import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import SearchBar from '../dashboard/sidebar/search/search';

interface ChatPreview {
  id: string;
  name: string;
  avatar: string;
  lastMessage: string;
  timestamp: string;
  status: 'online' | 'offline';
}

// Function to generate mock chat previews
const generateMockChatPreviews = (count: number): ChatPreview[] => {
  const messages = [
    'Hello',
    'Test test...',
    'Lorem ipsum dolor sit amet...',
    'How are you?',
    'What are you up to?',
    'Let’s catch up soon!',
    'Did you see the latest update?',
    'I’ll be there in 10 minutes.',
    'Can you send me the details?',
    'Thanks for your help!',
  ];

  return Array.from({ length: count }, (_, i) => ({
    id: `${i + 1}`,
    name: 'Youssef Lyoussfi',
    avatar: '/images/ayel-fil.jpg',
    lastMessage: messages[i % messages.length], // Cycle through messages
    timestamp: `${(i + 1) * 5} mins ago`,
    status: i % 2 === 0 ? 'online' : 'offline', // Alternate status
  }));
};

// Generate initial mock data
const mockChatPreviews = generateMockChatPreviews(50); // Generate 50 mock chats

function ChatList() {
  const [isOpen, setIsOpen] = useState(false); // For mobile menu toggle
  const [chats, setChats] = useState<ChatPreview[]>([]); // Chat data
  const [page, setPage] = useState(1); // Current page for pagination
  const [loading, setLoading] = useState(false); // Loading state
  const chatListRef = useRef<HTMLDivElement>(null); // Ref for the chat list container

  // Fetch more chats when the user scrolls to the bottom
  const fetchMoreChats = async () => {
    if (loading) return; // Prevent multiple requests
    setLoading(true);

    // Simulate an API call with a delay
    setTimeout(() => {
      const newChats = mockChatPreviews.slice((page - 1) * 5, page * 5); // Fetch 5 chats per page
      setChats((prev) => [...prev, ...newChats]);
      setPage((prev) => prev + 1);
      setLoading(false);
    }, 1000); // Simulate network delay
  };

  // Handle scroll event
  const handleScroll = () => {
    if (chatListRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = chatListRef.current;
      if (scrollHeight - (scrollTop + clientHeight) < 50) {
        fetchMoreChats(); // Fetch more chats when near the bottom
      }
    }
  };

  // Initial data fetch
  useEffect(() => {
    fetchMoreChats();
  }, []);

  // Attach scroll event listener
  useEffect(() => {
    const chatListElement = chatListRef.current;
    if (chatListElement) {
      chatListElement.addEventListener('scroll', handleScroll);
      return () => chatListElement.removeEventListener('scroll', handleScroll);
    }
  }, []);

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden p-4 bg-background border-b border-purple w-full text-left"
      >
        <h1 className="text-foreground font-pixel">Chat List</h1>
      </button>

      {/* Chat List */}
      <div
        className={`${
          isOpen ? 'block' : 'hidden'
        } lg:block h-full flex flex-col bg-background border-r border-purple`}
      >
        <div className="p-4">
          <SearchBar />
        </div>

        {/* Scrollable Chat List */}
        <div
          ref={chatListRef}
          className="flex-1 overflow-y-auto"
          style={{ maxHeight: 'calc(100vh - 200px)' }} // Adjust height as needed
        >
          {chats.map((chat) => (
            <div
              key={chat.id}
              className="px-4 py-3 hover:bg-wine cursor-pointer border-l-2 border-transparent hover:border-orange"
            >
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <Image
                    src={chat.avatar || '/placeholder.svg'}
                    alt={chat.name}
                    width={40}
                    height={40}
                    className="rounded-sm"
                  />
                  {chat.status === 'online' && (
                    <div className="absolute bottom-0 right-0 w-2 h-2 bg-green rounded-full" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline">
                    <h3 className="text-foreground font-pixel text-sm truncate">
                      {chat.name}
                    </h3>
                    <span className="text-gray-500 text-xs font-pixel">
                      {chat.timestamp}
                    </span>
                  </div>
                  <p className="text-gray-500 text-xs truncate">
                    {chat.lastMessage}
                  </p>
                </div>
              </div>
            </div>
          ))}

          {/* Loading Indicator */}
          {loading && (
            <div className="flex justify-center p-4">
              <span className="text-gray-500 font-pixel">Loading...</span>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default ChatList;