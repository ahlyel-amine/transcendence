import * as React from "react";
import Avatar from "../shared/Avatar";
import { Card } from "../shared/Card";

interface MessageBubbleProps {
  message: string;
  alignment: "left" | "right";
  avatar: string;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  alignment,
  avatar,
}) => {
  return (
    <article
      className={`flex gap-2.5 items-start px-3.5 py-3 w-full ${alignment === "right" ? "justify-end" : ""}`}
    >
      {alignment === "left" && (
        <Avatar
        top={false}
            size="md"
            username={avatar}
            showBorder={true}
            borderClassName="border-2 border-background"
        />
      )}

      <Card top
        className={`flex-1 gap-2.5 p-2 max-w-lg text-base leading-normal shadow-sm min-h-[72px] min-w-32 text-slate-200 ${
          alignment === "left"
            ? "bg-[#34293D] border-[solidpx] border-opacity-50"
            : "bg-zinc-800 border-[solidpx] border-zinc-400"
        }`}
      >
        {message}
      </Card>

      {alignment === "right" && (
        <Avatar
            size="md"
            top={false}
            username={avatar}
            showBorder={true}
            borderClassName="border-2 border-background"
            isLink
            
        />
      )}
    </article>
  );
};

export default MessageBubble;