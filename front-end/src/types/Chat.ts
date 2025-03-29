export interface ChatMessage {
    id: string;
    content: string;
    timestamp: string;
    is_read: boolean;
    sender: string;
    reciever : string;
  }
  
  export interface ChatFriend {
    username: string;
    avatar: string;
    last_message: 
      {
        content: string;
        timestamp: string;
        sender_id: number;
        is_blocked: boolean;
      };
  }
  