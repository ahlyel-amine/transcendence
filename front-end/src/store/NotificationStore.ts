import { atom, useAtom } from "jotai";
import { use, useEffect } from "react";
import { apiGet, apiWebSocket } from "@/app/utils/actions/apiActions";
import {
  showErrorToast,
  showGameInviteToast,
  showInfoToast,
} from "@/app/utils/actions/toastActions";
import { useFriends } from "./friendsStore";
import { useRouter } from "next/navigation";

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
 * This atom is used to store the friend statuses.
 * It is initialized with an empty object, which means there are no friend statuses.
 *
 * **/
const friendStatusesAtom = atom<Record<string, string>>({});
/**
 * This hook is used to manage notifications and handle real-time updates via WebSocket.
 * It provides functions to mark notifications as read and automatically handles incoming notifications.
 *
 * @returns {Object} An object containing the notifications, unread count, and functions to handle notifications.
 **/
export function useNotifications() {
  const [notifications, setNotifications] = useAtom(notificationsAtom);
  const [unreadCount, setUnreadCount] = useAtom(unreadCountAtom);
  const [friendStatuses, setFriendStatuses] = useAtom(friendStatusesAtom);
  const { getFriends, getAllData } = useFriends();
  const router = useRouter();
  /**
   * This function is used to call the notificatiion .
   *
   * @returns {Promise<WebSocket|null>} A promise that resolves to the websocket connection or null.
   * **/
  const caliingwebsocket = (username?: string): Promise<WebSocket | null> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const wsNotif = apiWebSocket(
          "notifications",
          "getNotificationsWebsocket"
        );
        if (wsNotif) {
          console.log("usename", username);
          if (username) {
            // Function to send game invite when connection is ready
            const sendGameInvite = () => {
              console.log("Sending game invitation to:", username);
              const messageObj = {
                type: "game_invite",
                user_to: username,
              };
              wsNotif.send(JSON.stringify(messageObj));
            };

            // Check connection state and act accordingly
            if (wsNotif.readyState === WebSocket.OPEN) {
              // Connection is already open, send immediately
              sendGameInvite();
            } else if (wsNotif.readyState === WebSocket.CONNECTING) {
              // Connection is still establishing, wait for it to open
              console.log(
                "WebSocket is connecting. Will send invite when ready."
              );
              wsNotif.addEventListener("open", sendGameInvite);
            }
          }
          wsNotif.onmessage = (event) => {
            const message = JSON.parse(event.data);
            const newNotification = {
              ...message,
            };

            if (message.type == "update_stats") {
              const updatedStatuses: Record<string, string> = {};

              // Check if message.data is an array and handle accordingly
              if (typeof message.data === "object" && message.data !== null) {
                //match.data is an object of friend statuses
                Object.entries(message.data).forEach(
                  async ([username, status]) => {
                    const friendsList = await getFriends();

                    if (friendsList) {
                      const isFriend = friendsList.some(
                        (friendship) =>
                          friendship.friend === username ||
                          friendship.creator === username
                      );

                      if (isFriend) {
                        updatedStatuses[username] = status as string;
                        setFriendStatuses((prev) => ({
                          ...prev,
                          [username]: status as string,
                        }));
                      }
                    }
                  }
                );

                // Update the friendStatuses atom with the new statuses
                if (Object.keys(updatedStatuses).length > 0) {
                  setFriendStatuses((prev) => ({
                    ...prev,
                    ...updatedStatuses,
                  }));
                }
              }
            } else if (message.type == "game_invite") {
              if (message.error) {
                showErrorToast(message.error);
              } else {
                const newNotification = {
                  ...message,
                };

                setNotifications((prev) => [newNotification, ...prev]);
                setUnreadCount((prev) => prev + 1);
                showGameInviteToast(message.friend,() => {
                  const messageObj = {
                    type: "game_accept",
                    user_to: message.friend,
                  };
                  wsNotif.send(JSON.stringify(messageObj));
                },() => {
                  const messageObj = {
                    type: "game_decline",
                    user_to: message.friend,
                  };
                  wsNotif.send(JSON.stringify(messageObj));
                },3000000);
               
              }
            } else if (message.type == "friendship") {
              getAllData();
              setNotifications((prev) => [newNotification, ...prev]);
              setUnreadCount((prev) => prev + 1);
              showInfoToast(`${message.friend || "Someone"} invited you to be their friend!`);
            }
            else if (message.status == "matched") {
              router.push(message.url);
            }
            // else if (message.type == "") {
            // if (
            //   message.type !== "state_change" &&
            //   message.type !== "update_stats"
            // ) {
            //   setNotifications((prev) => [newNotification, ...prev]);
            //   setUnreadCount((prev) => prev + 1);
            //   showInfoToast(message.message);
            // }
          };

          wsNotif.onclose = () => {
            console.log("WebSocket connection closed");
          };

          wsNotif.onerror = (error) => {};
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
    friendStatuses,
    markAllAsRead,
    markAsRead,
    fetchNotifications,
    caliingwebsocket,
  };
}
