import { ButtonCard } from "@/components/buttons/Iconbutton"
import { AcceptIcon, CancelIcon } from "@/components/icons/Icons"
import Avatar from "@/components/shared/Avatar"
import { Card } from "@/components/shared/Card"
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
    <Card top className="flex items-center justify-between w-full px-1 py-1 bg-wisteria">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 border-2 border-[#58406b] overflow-hidden">
          {/* <img src={ "/placeholder.svg"} alt={name} className="w-full  object-cover " /> */}
          <Avatar
            size="md"
            isLink
            className="w-full h-full object-cover"
            username={name}
          />
        </div>
        <div>
          <h3 className="  text-sm text-white">{name}</h3>
          <p className="  text-xs text-white/60">{time}</p>
        </div>
      </div>
      <div className="flex gap-2 bg-[#6C6279] p-6 justify-end">
        {type === "incoming" && (
          // <button className="w-8 h-8 bg-green  flex items-center justify-center hover:opacity-90"
          // onClick={() => acceptFriendRequest(name)}>
          
          //   <AcceptIcon className="w-4 h-4 text-white" />
          // </button>
          <ButtonCard
            icon={AcceptIcon}
            size="md"
            className="bg-green hover:bg-blue"
            onClick={() => acceptFriendRequest(name)}
          />
        )}
        {/* <button className="w-8 h-8 bg-[#ebdbb2] flex items-center justify-center hover:opacity-90"
        onClick={() => rejectFriendRequest(name)}>
          <CancelIcon className="w-4 h-4 text-[#282828]" />
        </button> */}
        <ButtonCard
          icon={CancelIcon}
          size="md"
          className="bg-foreground"
          onClick={() => rejectFriendRequest(name)}
        />
      </div>
    </Card>
  )
}

export default RequestItem;