import { ButtonCard } from "@/components/buttons/Iconbutton";
import { ChatIcon, CupIcon } from "@/components/icons/Icons";
import Avatar from "@/components/shared/Avatar";
import { Card } from "@/components/shared/Card";
import { useNotifications } from "@/store/NotificationStore";
import { useRouter } from "next/navigation";

interface FriendItemProps {
  name: string;
}

export function FriendItem({ name }: FriendItemProps) {
  const router = useRouter();
  const { caliingwebsocket } = useNotifications();

  const { friendStatuses } = useNotifications();
  const currentStatus = friendStatuses[name];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online":
        return "text-[#73b06f]";
      case "inGame":
        return "text-orange ";
      case "inQueue":
        return "text-orange ";
      default:
        return "text-white/60";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "online":
        return "Online";
      case "inGame":
        return "In Game";
      case "inQueue":
        return "In Queue";
      default:
        return "Offline";
    }
  };

  return (
    <Card
      top
      className="flex items-center justify-between px-6 py-4 bg-wisteria"
    >
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 border-2 border-[#58406b] overflow-hidden">
          {/* <img src={currentProfile?.avatar || "/placeholder.svg"} alt={name} className="w-full h-full object-cover " /> */}
          <Avatar isLink username={name} size={"md"} />
        </div>
        <div>
          <h3 className="  text-sm text-white">{name}</h3>
          <p className={`  text-xs ${getStatusColor(currentStatus)}`}>
            {getStatusText(currentStatus)}
          </p>
        </div>
      </div>
      <div className="flex gap-2">
        <ButtonCard
          icon={CupIcon}
          size="sm"
          className="bg-orange"
          onClick={() => caliingwebsocket(name)}
          disabled={getStatusText(currentStatus) !== "Online"}
        />
        <ButtonCard
          icon={ChatIcon}
          size="sm"
          className="bg-blue"
          onClick={() => router.push(`/pimpon/chat/${name}`)}
        />
      </div>
    </Card>
  );
}
