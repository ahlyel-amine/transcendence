import { atom, useAtom } from "jotai";
import { apiGet } from "@/app/utils/actions/apiActions";
import { useEffect } from "react";
import { ChatContact, ChatMessage } from "@/types/Chat";
import { useWebSocket } from "./websockestore";
// Atom to store the list of chat users
const chatUsersAtom = atom<ChatContact[]>([]);

// Atom to store the selected chat user
const selectedChatUserAtom = atom<ChatContact | null>(null);

// Atom to store the chat messages
const chatMessagesAtom = atom<ChatMessage[]>([]);

/**
 * This hook is used to manage the chat state.
 * It provides functions to fetch chat users, select a chat user, and handle real-time messaging.
 *
 * @example
 * const { chatUsers, fetchChatUsers, selectChatUser, chatMessages, sendChatMessage } = useChat();
 *
 * <Button onClick={() => selectChatUser(user)} />
 *
 * @returns {Object} An object containing chat users, selected user, messages, and related functions.
 **/
export const useChat = () => {
  const [chatUsers, setChatUsers] = useAtom(chatUsersAtom);
  const [selectedChatUser, setSelectedChatUser] = useAtom(selectedChatUserAtom);
  const [chatMessages, setChatMessages] = useAtom(chatMessagesAtom);

  // Use the reusable WebSocket hook
  const { messages: wsMessages, sendMessage: sendWsMessage } = useWebSocket("ws://localhost:8000/chat ", {
    user_id: selectedChatUser?.userId || "",
    recipient_id: selectedChatUser?.userId || "",
  });

  /**
   * This function is used to fetch the list of chat users.
   *
   * @returns {void}
   **/
  const fetchChatUsers = async () => {
    try {
      const response = await apiGet("chat", "getChatUsers");
      setChatUsers(response);
    } catch (error) {
      console.error("Failed to fetch chat users:", error);
    }
  };

  /**
   * This function is used to select a chat user.
   *
   * @param {ChatContact} user - The chat user to select.
   * @returns {void}
   **/
  const selectChatUser = (user: ChatContact) => {
    setSelectedChatUser(user);
  };

  /**
   * This function is used to fetch the chat messages for the selected user.
   *
   * @returns {void}
   **/
  const fetchChatMessages = async () => {
    if (!selectedChatUser) return;

    try {
      const response = await apiGet("chat", "getMessages", `${selectedChatUser.userId }`);
      setChatMessages(response);
    } catch (error) {
      console.error("Failed to fetch chat messages:", error);
    }
  };

  /**
   * This function is used to send a chat message.
   *
   * @param {string} text - The message text.
   * @returns {void}
   **/
  const sendChatMessage = (text: string) => {
    if (!selectedChatUser) return;

    const message: ChatMessage = {
      id: Date.now().toString(),
      senderId: 1, // Replace with the current user's ID
      text,
      timestamp: new Date().toISOString(),
    };

    sendWsMessage({ type: "chat_message", message: text });
    setChatMessages((prev) => [...prev, message]);
  };

  // Automatically fetch chat messages when the selected user changes
  useEffect(() => {
    if (selectedChatUser) {
      fetchChatMessages();
    }
  }, [selectedChatUser]);

  // Update chat messages when WebSocket messages are received
  useEffect(() => {
    if (wsMessages.length > 0) {
      const lastMessage = wsMessages[wsMessages.length - 1];
      if (lastMessage.type === "chat_message") {
        setChatMessages((prev) => [
          ...prev,
          {
            id: Date.now().toString(),
            senderId: selectedChatUser?.userId || 0,
            text: lastMessage.message,
            timestamp: new Date().toISOString(),
          },
        ]);
      }
    }
  }, [wsMessages]);

  return {
    chatUsers,
    fetchChatUsers,
    selectedChatUser,
    selectChatUser,
    chatMessages,
    sendChatMessage,
  };
};