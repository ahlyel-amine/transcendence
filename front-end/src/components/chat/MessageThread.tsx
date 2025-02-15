import React from 'react';
import Image from 'next/image';

interface Message {
  id: string;
  content: string;
  sender: string;
  timestamp: string;
  avatar: string;
  isSent: boolean;
}

const messages: Message[] = [
  {
    id: '1',
    content: 'Hello',
    sender: 'Youssef Lyoussfi',
    timestamp: 'Just now',
    avatar: '/images/ayel-fil.jpg',
    isSent: false,
  },
  {
    id: '2',
    content:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea. commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
    sender: 'You',
    timestamp: '1 min ago',
    avatar: '/images/ayel-fil.jpg',
    isSent: true,
  },
  {
    id: '3',
    content: 'Test test.... longer text',
    sender: 'Youssef Lyoussfi',
    timestamp: '2 min ago',
    avatar: '/images/ayel-fil.jpg',
    isSent: false,
  },
  {
    id: '4',
    content: 'Ey yooo whats up',
    sender: 'You',
    timestamp: 'Just now',
    avatar: '/images/ayel-fil.jpg',
    isSent: true,
  },
];

const MessageThread = () => {
  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.map((message) => (
        <div
          key={message.id}
          className={`flex ${message.isSent ? 'justify-end' : 'justify-start'}`}
        >
          <div
            className={`flex ${
              message.isSent ? 'flex-row-reverse' : 'flex-row'
            } items-end space-x-2`}
          >
            <Image
              src={message.avatar || '/placeholder.svg'}
              alt={message.sender}
              width={32}
              height={32}
              className="rounded-sm"
            />
            <div className={`max-w-lg ${message.isSent ? 'mr-2' : 'ml-2'}`}>
              <div
                className={`p-3 rounded-sm ${
                  message.isSent
                    ? 'bg-background text-foreground'
                    : 'bg-wine text-foreground'
                }`}
              >
                <p className="text-sm font-pixel whitespace-pre-wrap break-words">
                  {message.content}
                </p>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default MessageThread;