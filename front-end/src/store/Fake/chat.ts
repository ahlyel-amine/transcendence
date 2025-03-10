"use client"

import { useEffect, useMemo } from "react"
import { atom, useAtom } from "jotai"
import { ChatContact, ChatMessage } from "@/types/Chat"

// Fake data generation functions
const generateFakeContact = (id: number): ChatContact => ({
  userId: id,
  displayName: `User ${id}`,
  avatar: `https://api.dicebear.com/6.x/pixel-art/svg?seed=user-${id}&backgroundColor=${
    ["d1d4f9", "b6e3f4", "c0aede", "ffd5dc"][id % 4]
  }`,
  lastMessage: ["Hello there!", "What's up?", "Good game!", "Are you ready?"][id % 4],
  timestamp:  Date().toString(), // Use ISO string for consistency
  status: (["online", "away", "offline"] as const)[id % 3],
  unreadCount: Math.floor(Math.random() * 5),
})

const generateFakeContacts = (count: number): ChatContact[] => {
  return Array.from({ length: count }, (_, i) => ({
    userId: i + 1,
    displayName: `Youssef Lyoussfi`,
    avatar: `https://api.dicebear.com/6.x/pixel-art/svg?seed=youssef&backgroundColor=d1d4f9`,
    lastMessage: "Ey yooo but whats up",
    timestamp:  Date().toString(), // Use ISO string for consistency
    status: i === 0 ? "online" : i === 1 ? "away" : "offline",
    unreadCount: i === 0 ? 2 : 0,
  }))
}

const generateFakeMessage = (id: number, senderId: number): ChatMessage => ({
  id: id.toString(),
  senderId,
  text:
    id % 2 === 0
      ? "Hello."
      : id % 3 === 0
        ? "test test ..... longer text"
        : id % 5 === 0
          ? "Ey yooo whats up"
          : "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollis anim id est laborum",
  timestamp: new Date().toISOString(), // Use ISO string for consistency
})

const generateFakeMessages = (count: number, currentUserId: number, contactId: number): ChatMessage[] => {
  return Array.from({ length: count }, (_, i) => {
    const senderId = i % 2 === 0 ? contactId : currentUserId
    return generateFakeMessage(i + 1, senderId)
  })
}

// Atoms for state management
const chatContactsAtom = atom<ChatContact[]>([])
const selectedContactAtom = atom<ChatContact | null>(null)
const chatMessagesAtom = atom<Record<number, ChatMessage[]>>({})
const currentUserIdAtom = atom<number>(1)

export function useFakeChats() {
  const [chatUsers, setChatContacts] = useAtom(chatContactsAtom)
  const [selectedChatUser, setSelectedContact] = useAtom(selectedContactAtom)
  const [chatMessages, setChatMessages] = useAtom(chatMessagesAtom)
  const [currentUserId, setCurrentUserId] = useAtom(currentUserIdAtom)

  // Simulated API call delay
  const simulateDelay = () => new Promise((resolve) => setTimeout(resolve, 500))

  // Fetch fake contacts
  const fetchChatUsers = async () => {
    await simulateDelay()
    const contacts = generateFakeContacts(100)
    setChatContacts(contacts)
    return contacts
  }

  const memoizedFetchChatUsers = useMemo(() => fetchChatUsers, [])

  // Fetch fake messages for a specific contact
  const fetchChatMessages = async (contactId: number) => {
    await simulateDelay()

    // Predefined messages to match the Figma design
    const messages = [
      {
        id: "1",
        senderId: contactId,
        text: "Hello.",
        timestamp: new Date().toISOString(),
      },
      {
        id: "2",
        senderId: currentUserId,
        text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollis anim id est laborum",
        timestamp: new Date().toISOString(),
      },
      {
        id: "3",
        senderId: contactId,
        text: "test test ..... longer text",
        timestamp: new Date().toISOString(),
      },
      {
        id: "4",
        senderId: currentUserId,
        text: "Ey yooo whats up",
        timestamp: new Date().toISOString(),
      },
    ]

    setChatMessages((prev) => ({ ...prev, [contactId]: messages }))
    return messages
  }

  // Send a fake message
  const sendChatMessage = async (contactId: number, text: string) => {
    await simulateDelay()

    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      senderId: currentUserId,
      text,
      timestamp: new Date().toISOString(),
    }

    setChatMessages((prev) => {
      const contactMessages = prev[contactId] || []
      return { ...prev, [contactId]: [...contactMessages, newMessage] }
    })

    // Update last message in contacts
    setChatContacts((prev) =>
      prev.map((contact) =>
        contact.userId === contactId ? { ...contact, lastMessage: text, timestamp: new Date().toISOString() } : contact,
      ),
    )

    return newMessage
  }

  // Select a contact
  const selectChatUser = async (user: ChatContact) => {
    const contact = chatUsers.find((c) => c.userId === user.userId)
    if (contact) {
      setSelectedContact(contact)

      // If no messages exist for this contact, fetch them
      if (!chatMessages[user.userId]) {
        await fetchChatMessages(user.userId)
      }

      // Mark messages as read
      setChatContacts((prev) => prev.map((c) => (c.userId === user.userId ? { ...c, unreadCount: 0 } : c)))
    }
    return contact
  }

  // Initialize contacts if empty
  useEffect(() => {
    if (chatUsers.length === 0) {
      memoizedFetchChatUsers()
    }
  }, [chatUsers.length, memoizedFetchChatUsers])

  return {
    chatUsers,
    selectedChatUser,
    chatMessages,
    currentUserId,
    fetchChatUsers,
    fetchChatMessages,
    sendChatMessage,
    selectChatUser,
  }
}