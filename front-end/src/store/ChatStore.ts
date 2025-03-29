import { atom, useAtom } from "jotai";
import { useEffect, useRef, useState } from "react";
import { apiGet, apiWebSocket } from "@/app/utils/actions/apiActions";
import { showErrorToast, showInfoToast } from "@/app/utils/actions/toastActions";
import { ChatFriend, ChatMessage } from "@/types/Chat";
import { useProfile } from "./profileStore";

// Atoms
const messagesAtom = atom<Record<string, ChatMessage[]>>({});
const chatFriendsAtom = atom<ChatFriend[]>([]);
const activeChatRoomIdAtom = atom<string | null>(null);
const unreadMessagesCountAtom = atom<Record<string, number>>({});

/**
 * This hook is used to manage chat functionality and handle real-time messaging via WebSocket.
 * It provides functions to send messages, fetch message history, and manage chat connections.
 *
 * @returns {Object} An object containing chat state and functions to handle chat operations.
 **/
export function useChat() {
  const [messages, setMessages] = useAtom(messagesAtom);
  const [chatFriends, setChatFriends] = useAtom(chatFriendsAtom);
  const [activeChatRoomId, setActiveChatRoomId] = useAtom(activeChatRoomIdAtom);
  const [unreadMessagesCount, setUnreadMessagesCount] = useAtom(unreadMessagesCountAtom);
  const socketRef = useRef<WebSocket | null>(null);
  const isConnectingRef = useRef(false);
  const reconnectAttempts = useRef(0);
  const MAX_RECONNECT_ATTEMPTS = 5;
  const RECONNECT_DELAY = 3000;
  const { userProfile } = useProfile();
  const currentUsername = userProfile?.username;

  /**
   * Clean up WebSocket connection on component unmount
   */
  useEffect(() => {
    return () => {
      if (socketRef.current) {
        socketRef.current.onclose = null; // Remove handlers to prevent reconnection attempts
        socketRef.current.close();
      }
    };
  }, []);

  /**
   * Initialize or reuse a WebSocket connection for a specific chat room
   * 
   * @param {string} roomId - The ID of the chat room to connect to
   * @returns {Promise<WebSocket|null>} - The WebSocket connection or null if connection failed
   */
  const initChatWebSocket = async (roomId: string): Promise<WebSocket | null> => {
    if (!roomId || !currentUsername) {
      console.error("Cannot initialize WebSocket: missing roomId or username");
      return null;
    }

    // If already connecting, wait
    if (isConnectingRef.current) {
      console.log("WebSocket connection already in progress, waiting...");
      return socketRef.current;
    }

    // If already connected to the same room, return existing connection
    if (
      socketRef.current?.readyState === WebSocket.OPEN &&
      activeChatRoomId === roomId
    ) {
      console.log("Reusing existing WebSocket connection for room:", roomId);
      return socketRef.current;
    }

    isConnectingRef.current = true;
    console.log("Initializing WebSocket for room:", roomId);

    try {
      // Close existing connection if any
      if (socketRef.current) {
        socketRef.current.onclose = null; // Remove reconnection handlers
        socketRef.current.close();
        socketRef.current = null;
      }

      // Create new connection

      const wsChat = apiWebSocket("chat", "sendChatMessage", roomId);

      if (!wsChat) {
        throw new Error("Failed to create WebSocket connection");
      }
      console.log("WebSocket created:", wsChat);
      return new Promise<WebSocket>((resolve, reject) => {
        const timeout = setTimeout(() => {
          if (wsChat.readyState !== WebSocket.OPEN) {
            wsChat.close();
            isConnectingRef.current = false;
            reject(new Error("Connection timeout"));
          }
        }, 5000);

        wsChat.onopen = () => {
          clearTimeout(timeout);
          console.log("WebSocket connected successfully for room:", roomId);
          socketRef.current = wsChat;
          setActiveChatRoomId(roomId);
          isConnectingRef.current = false;
          reconnectAttempts.current = 0; // Reset reconnect attempts on successful connection
          resolve(wsChat);
        };

        wsChat.onerror = (error) => {
          clearTimeout(timeout);
          console.error("WebSocket error:", error);
          isConnectingRef.current = false;
          reject(error);
        };

        wsChat.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            console.log("WebSocket message received:", data);
            
            if (data.type === "chat_message") {
              const message = {
                id: data.timestamp || Date.now().toString(),
                content: data.content,
                sender: data.sender,
                reciever: data.receiver || roomId,
                timestamp: data.timestamp || new Date().toISOString(),
                is_read: data.is_read // Messages sent by current user are automatically read
              };
              
              // Update messages for this room
              setMessages((prev) => {
                console.log("Adding new message", message);
                const roomMessages = [...(prev[roomId] || [])];
                // Avoid duplicate messages
                if (!roomMessages.some(m => m.id === message.id)) {
                  roomMessages.push(message);
                }
                return { ...prev, [roomId]: roomMessages };
              });
              
              // Update unread count if message is from someone else
              if (data.sender !== currentUsername && activeChatRoomId !== roomId) {
                setUnreadMessagesCount((prev) => ({
                  ...prev,
                  [roomId]: (prev[roomId] || 0) + 1
                }));
                
                // Show notification for new message when not in active chat
              }
            }
          } catch (error) {
            console.error("Error processing WebSocket message:", error);
          }
        };

        wsChat.onclose = (event) => {
          clearTimeout(timeout);
          console.log("WebSocket closed with code:", event.code);
          socketRef.current = null;
          isConnectingRef.current = false;
          
          // Attempt reconnect if this was unexpected and was for active chat room
          if (activeChatRoomId === roomId && reconnectAttempts.current < MAX_RECONNECT_ATTEMPTS) {
            const delay = RECONNECT_DELAY * (reconnectAttempts.current + 1);
            console.log(`Attempting to reconnect in ${delay}ms, attempt ${reconnectAttempts.current + 1}/${MAX_RECONNECT_ATTEMPTS}`);
            
            setTimeout(() => {
              reconnectAttempts.current += 1;
              initChatWebSocket(roomId)
                .catch(error => console.error("Reconnection failed:", error));
            }, delay);
          } else if (reconnectAttempts.current >= MAX_RECONNECT_ATTEMPTS) {
            console.log("Maximum reconnection attempts reached");
            showErrorToast("Connection lost. Please refresh the page.");
          }
        };
      });
    } catch (error) {
      isConnectingRef.current = false;
      console.error("WebSocket connection failed:", error);
      return null;
    }
  };

  /**
   * Fetch message history for a specific chat room
   * 
   * @param {string} roomId - The ID of the chat room
   * @returns {Promise<{success: boolean, response?: any, error?: string}>} Result of the fetch operation
   */
  const fetchMessages = async (roomId: string) => {
    try {
      console.log("Fetching messages for room:", roomId);
      const response = await apiGet("chat", "getMessages", roomId);
      
      if (response instanceof Array) {
        // Store messages in the correct room slot
        setMessages(prev => ({ 
          ...prev, 
          [roomId]: response 
        }));
        
        // Reset unread count for this room when messages are fetched
        if (activeChatRoomId === roomId) {
          setUnreadMessagesCount(prev => ({
            ...prev,
            [roomId]: 0
          }));
        }
        
        return { success: true, response };
      }
      
      return { 
        success: false, 
        error: response?.error || "No messages found" 
      };
    } catch (error) {
      console.error("Failed to fetch messages:", error);
      return { 
        success: false, 
        error: "Failed to fetch messages" 
      };
    }
  };

  /**
   * Fetch list of chat friends/contacts
   * 
   * @returns {Promise<{success: boolean, response?: ChatFriend[], error?: string}>} Result of the fetch operation
   */
  const fetchChatFriends = async () => {
    try {
      console.log("Fetching chat friends");
      const response = await apiGet("chat", "getChatFriends");
      
      if (response instanceof Array) {
        setChatFriends(response);
        return { success: true, response };
      }
      
      return { 
        success: false, 
        error: response?.error || "No chat friends found" 
      };
    } catch (error) {
      console.error("Failed to fetch chat friends:", error);
      return { 
        success: false, 
        error: "Failed to fetch chat friends" 
      };
    }
  };

  /**
   * Set the active chat room ID without initializing WebSocket or fetching messages
   * 
   * @param {string} roomId - The ID of the chat room to make active
   */
  const setActiveRoom = (roomId: string) => {
    if (roomId) {
      setActiveChatRoomId(roomId);
      
      // Reset unread count for this room
      setUnreadMessagesCount(prev => ({
        ...prev,
        [roomId]: 0
      }));
    }
  };

  /**
   * Send a message in the active chat room
   * 
   * @param {string} message - The message content to send
   * @returns {Promise<boolean>} Whether the send operation was successful
   */
  const sendMessage = async (message: string): Promise<boolean> => {
    if (!activeChatRoomId) {
      showErrorToast("No active chat room selected");
      return false;
    }

    if (!message.trim()) {
      showErrorToast("Message cannot be empty");
      return false;
    }

    if (!currentUsername) {
      showErrorToast("User not authenticated");
      return false;
    }

    try {
      // Ensure we have a connection
      console.log("[ON SEND] socketRef.current", socketRef.current);
      const connection = socketRef.current?.readyState === WebSocket.OPEN
        ? socketRef.current
        : await initChatWebSocket(activeChatRoomId);

      if (!connection) {
        showErrorToast("Connection error");
        return false;
      }

      const messageObj = {
        type: "chat_message",
        message: message,
      };

      console.log("Sending message:", messageObj);
      connection.send(JSON.stringify(messageObj));
      
      // Optimistically add message to UI
      const tempMessage: ChatMessage = {
        id: `temp-${Date.now()}`,
        content: message,
        sender: currentUsername,
        reciever: activeChatRoomId,
        timestamp: new Date().toISOString(),
        is_read: true, // Own messages are always read
      };

      // setMessages(prev => {
      //   const roomMessages = [...(prev[activeChatRoomId] || []), tempMessage];
      //   return { ...prev, [activeChatRoomId]: roomMessages };
      // });

      return true;
    } catch (error) {
      console.error("Error sending message:", error);
      showErrorToast("Failed to send message");
      return false;
    }
  };

  /**
   * Get messages for the currently active chat room
   */
  const activeRoomMessages = activeChatRoomId 
    ? (messages[activeChatRoomId] || [])
    : [];

  /**
   * Get total unread messages count across all chats
   */
  const totalUnreadCount = Object.values(unreadMessagesCount)
    .reduce((sum, count) => sum + count, 0);

  /**
   * Mark all messages in a room as read
   * 
   * @param {string} roomId - The ID of the chat room
   */
  const markRoomAsRead = (roomId: string) => {
    if (!roomId) return;
    
    // Update messages to mark as read
    setMessages(prev => {
      const roomMessages = prev[roomId] || [];
      const updatedMessages = roomMessages.map(msg => ({
        ...msg,
        is_read: true
      }));
      
      return { ...prev, [roomId]: updatedMessages };
    });
    
    // Reset unread count for this room
    setUnreadMessagesCount(prev => ({
      ...prev,
      [roomId]: 0
    }));
  };

  /**
   * Close the current WebSocket connection
   */
  const disconnectChat = () => {
    if (socketRef.current) {
      socketRef.current.onclose = null; // Remove reconnection handlers
      socketRef.current.close();
      socketRef.current = null;
    }
  };

  return {
    messages: activeRoomMessages,
    allMessages: messages,
    chatFriends,
    activeChatRoomId,
    unreadMessagesCount,
    totalUnreadCount,
    initChatWebSocket,
    fetchMessages,
    fetchChatFriends,
    setActiveRoom,
    sendMessage,
    markRoomAsRead,
    disconnectChat,
  };
}