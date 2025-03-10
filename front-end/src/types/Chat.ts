export interface ChatMessage {
    id: string;
    senderId: number;
    text: string;
    timestamp: string;
  }
  
  export interface ChatContact {
    userId: number;
    displayName: string;
    avatar: string;
    lastMessage: string;
    timestamp: string;
    status: "online" | "offline" | "away";
    unreadCount?: number;
  }
  
  export interface ChatState {
    selectedContact: ChatContact | null;
    messages: ChatMessage[];
    contacts: ChatContact[];
  }