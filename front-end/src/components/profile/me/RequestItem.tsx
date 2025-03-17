import { AcceptIcon, CancelIcon } from "@/components/icons/Icons"
import { useFriends } from "@/store/friendsStore"
import React from "react"


interface RequestItemProps {
  name: string
  time: string
  type: "incoming" | "outgoing"
}

function RequestItem({ name, time, type }: RequestItemProps) {
  const { acceptFriendRequest, rejectFriendRequest } = useFriends();
  return (
    <div className="flex items-center justify-between px-6 py-4 bg-wisteria">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 border-2 border-[#58406b] overflow-hidden">
          <img src={ "/placeholder.svg"} alt={name} className="w-full h-full object-cover " />
        </div>
        <div>
          <h3 className="  text-sm text-white">{name}</h3>
          <p className="  text-xs text-white/60">{time}</p>
        </div>
      </div>
      <div className="flex gap-2">
        {type === "incoming" && (
          <button className="w-8 h-8 bg-green  flex items-center justify-center hover:opacity-90"
          onClick={() => acceptFriendRequest(name)}>
          
            <AcceptIcon className="w-4 h-4 text-white" />
          </button>
        )}
        <button className="w-8 h-8 bg-[#ebdbb2] flex items-center justify-center hover:opacity-90"
        onClick={() => rejectFriendRequest(name)}>
          <CancelIcon className="w-4 h-4 text-[#282828]" />
        </button>
      </div>
    </div>
  )
}

export default RequestItem;