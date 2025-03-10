import { ButtonCard } from "@/components/buttons/Iconbutton"
import { ChatIcon, CupIcon } from "@/components/icons/Icons"

interface FriendItemProps {
  avatar: string
  name: string
  status: "online" | "offline" | "in_game"
}

export function FriendItem({ avatar, name, status }: FriendItemProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "online":
        return "text-[#73b06f]"
      case "in_game":
        return "text-[#f26434]"
      default:
        return "text-white/60"
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "online":
        return "Online"
      case "in_game":
        return "In Game"
      default:
        return "Offline"
    }
  }

  return (
    <div className="flex items-center justify-between px-6 py-4 bg-wisteria">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 border-2 border-[#58406b] overflow-hidden">
          <img src={avatar || "/placeholder.svg"} alt={name} className="w-full h-full object-cover " />
        </div>
        <div>
          <h3 className="  text-sm text-white">{name}</h3>
          <p className={`  text-xs ${getStatusColor(status)}`}>{getStatusText(status)}</p>
        </div>
      </div>
      <div className="flex gap-2">
        <ButtonCard icon={CupIcon} size="md" className="bg-orange" onClick={() => console.log("sdfgsgdf")} disabled={getStatusText(status) !== 'Online'} />
        <ButtonCard icon={ChatIcon} size="md" className="bg-blue" onClick={() => console.log("sdfgsgdf")} />
      </div>
    </div>
  )
}

