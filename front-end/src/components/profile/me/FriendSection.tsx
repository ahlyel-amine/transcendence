"use client"
import React, { useState } from "react"
import RequestItem from "./RequestItem"
import { FriendItem } from "./FriendItem"
import { Card } from "@/components/shared/Card"

const requests: { id: number; type: "incoming" | "outgoing"; name: string; avatar: string; time: string }[] = [
  {
    id: 1,
    type: "incoming",
    name: "Youssef Lyoussfi",
    avatar: "https://api.dicebear.com/6.x/pixel-art/svg?seed=youssef&backgroundColor=b6e3f4",
    time: "1 min ago",
  },
  {
    id: 2,
    type: "incoming",
    name: "Abdesamie Elbrahmi",
    avatar: "https://api.dicebear.com/6.x/pixel-art/svg?seed=abdesamie&backgroundColor=b6e3f4",
    time: "20 min ago",
  },
  {
    id: 3,
    type: "incoming",
    name: "Amine Ahlyel",
    avatar: "https://api.dicebear.com/6.x/pixel-art/svg?seed=amine&backgroundColor=b6e3f4",
    time: "1 hour ago",
  },
  {
    id: 4,
    type: "outgoing",
    name: "Youssef Lyoussfi",
    avatar: "https://api.dicebear.com/6.x/pixel-art/svg?seed=youssef2&backgroundColor=b6e3f4",
    time: "1 min ago",
  },
]

const friends: { id: number; name: string; avatar: string; status: "online" | "offline" | "in_game" }[] = [
  {
    id: 1,
    name: "Youssef Lyoussfi",
    avatar: "https://api.dicebear.com/6.x/pixel-art/svg?seed=youssef&backgroundColor=b6e3f4",
    status: "online",
  },
  {
    id: 2,
    name: "Abdesamie Elbrahmi",
    avatar: "https://api.dicebear.com/6.x/pixel-art/svg?seed=abdesamie&backgroundColor=b6e3f4",
    status: "offline",
  },
  {
    id: 3,
    name: "Amine Ahlyel",
    avatar: "https://api.dicebear.com/6.x/pixel-art/svg?seed=amine&backgroundColor=b6e3f4",
    status: "in_game",
  },
]

function FriendRequestsContainer() {
  const [activeTab, setActiveTab] = useState<"incoming" | "outgoing">("incoming")

  return (
    <div className="flex flex-col h-full border-background border-4 gap-4">
      {/* Friend Requests Section */}
      <Card top={true} className=" bg-wine">
        <div className="p-6">
          <h2 className="  text-2xl text-white mb-4">Friend Requests</h2>

          {/* Tabs */}
          <div className="flex gap-6 mb-4">
            <button
              className={`  text-sm ${activeTab === "incoming" ? "text-white" : "text-white/60"}`}
              onClick={() => setActiveTab("incoming")}
            >
              Incoming
            </button>
            <button
              className={`  text-sm ${activeTab === "outgoing" ? "text-white" : "text-white/60"}`}
              onClick={() => setActiveTab("outgoing")}
            >
              Outgoing
            </button>
          </div>
        </div>

        {/* Requests List */}
        <div className="space-y-[2px]">
          {requests
            .filter((request) => request.type === activeTab)
            .map((request) => (
              <RequestItem
                key={request.id}
                avatar={request.avatar}
                name={request.name}
                time={request.time}
                type={request.type}
              />
            ))}
        </div>
        </Card>
<Card top={true} className="flex-1 bg-wine">

      {/* Friends Section */}
        <div className="p-6">
          <h2 className="  text-2xl text-white mb-4">Friends</h2>
        </div>
        <div className="space-y-[2px]">
          {friends.map((friend) => (
            <FriendItem key={friend.id} avatar={friend.avatar} name={friend.name} status={friend.status} />
        ))}
        </div>
</Card>

    </div>
  )
}

export default FriendRequestsContainer;