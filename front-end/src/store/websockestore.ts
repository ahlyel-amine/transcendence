import { atom, useAtom } from "jotai";
import { useEffect } from "react";

// Atom to store the WebSocket connection
const websocketAtom = atom<WebSocket | null>(null);

// Atom to store incoming messages
const messagesAtom = atom<any[]>([]);

/**
 * This hook is used to manage a WebSocket connection and handle messages.
 * It provides functions to send messages and automatically handles incoming messages.
 *
 * @param {string} url - The WebSocket URL.
 * @param {Object} params - Optional query parameters for the WebSocket connection.
 * @returns {Object} An object containing the messages and a function to send messages.
 **/
export const useWebSocket = (url: string, params: Record<string, string | number> = {}) => {
  const [socket, setSocket] = useAtom(websocketAtom);
  const [messages, setMessages] = useAtom(messagesAtom);

  // Initialize WebSocket connection
  useEffect(() => {
    const queryString = new URLSearchParams(params as Record<string, string>).toString();
    const wsUrl = queryString ? `${url}?${queryString}` : url;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log("WebSocket connected" + wsUrl);
      setSocket(ws);
    };

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      setMessages((prev) => [...prev, message]);
    };

    ws.onclose = () => {
      console.log("WebSocket disconnected" + wsUrl);
      setSocket(null);
    };

    return () => {
      ws.close();
    };
  }, [url, params, setSocket]);

  /**
   * This function is used to send a message via WebSocket.
   *
   * @param {any} message - The message to send.
   * @returns {void}
   **/
  const sendMessage = (message: any) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(message));
    }
  };

  return { messages, sendMessage };
};