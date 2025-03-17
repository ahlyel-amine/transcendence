import { atom, useAtom } from "jotai";
import { useEffect } from "react";
import { apiGet, apiWebSocket } from "@/app/utils/actions/apiActions";
import { showInfoToast } from "@/app/utils/actions/toastActions";


/** 
 * 
 * This atom is used to store the notifications.
 * It is initialized with an empty array, which means there are no notifications.
 * 
 * **/

const notificationsAtom = atom<any[]>([]);


/**
 * This atom is used to store the unread count of notifications.
 * It is initialized with a value of 0, which means there are no unread notifications.
 * 
 * **/
const unreadCountAtom = atom<number>(0);

/**
 * This hook is used to manage notifications and handle real-time updates via WebSocket.
 * It provides functions to mark notifications as read and automatically handles incoming notifications.
 *
 * @returns {Object} An object containing the notifications, unread count, and functions to handle notifications.
 **/
export function useNotifications() {
  const [notifications, setNotifications] = useAtom(notificationsAtom);
  const [unreadCount, setUnreadCount] = useAtom(unreadCountAtom);


/**
 * This function is used to call the notificatiion .
 *    
 * @returns {Promise<WebSocket|null>} A promise that resolves to the websocket connection or null.
 * **/
  const caliingwebsocket = (): Promise<WebSocket|null> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const wsNotif = apiWebSocket("notifications", "getNotificationsWebsocket");
        if (wsNotif) {
         
            wsNotif.onmessage = (event) => {
                const message = JSON.parse(event.data);
                const newNotification = {
          ...message,
          read: false,
        };
        // if(message.type === "game_invite"){
        //   showInfoToast(message.message);
        // }
        // else if(message.type === "friend_request"){
        //   showInfoToast(message.message);
        // }
        // else if(message.type === "friendship"){
        // else{
        setNotifications((prev) => [message, ...prev]);
        setUnreadCount((prev) => prev + 1);
        showInfoToast(message.message);
      };

      wsNotif.onclose = () => {
          console.log("WebSocket connection closed");
        };
        
        wsNotif.onerror = (error) => {
        };
        }
        resolve(wsNotif || null);
      }, 1000);
    });
  };
    
  
  /**
   * This function is used to mark all notifications as read.
   *
   * @returns {void}
   **/
  const markAllAsRead = () => {
    setNotifications((prev) =>
      prev.map((notification) => ({ ...notification, read: true }))
    );
    setUnreadCount(0);
  };

  /**
   * This function is used to mark a specific notification as read.
   *
   * @param {number} id - The ID of the notification to mark as read.
   * @returns {void}
   **/
  const markAsRead = (id: number) => {
    setNotifications((prev) =>
      prev.map((notification) =>
        notification.id === id ? { ...notification, read: true } : notification
      )
    );
    setUnreadCount((prev) => prev - 1);
  };

  /**
   * This function is used to fetch notifications from the server.
   *
   * @returns {Object} An object containing the success status and an error message if the update fails.
   **/
  const fetchNotifications = async () => {
    try {
      const response = await apiGet("notifications", "getNotifications");
      if (response instanceof Array) {
        setNotifications(response.reverse());
        markAllAsRead();
        return { success: true, response: response };
      } else {
        return {
          success: false,
          error: response.error || "no notifications found",
        };
      }
    } catch (error) {
      console.error("Fetch notifications error:", error);
    }
  };

  return {
    notifications,
    unreadCount,
    markAllAsRead,
    markAsRead,
    fetchNotifications,
    caliingwebsocket
  };
}


