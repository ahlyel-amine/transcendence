import * as React from "react";
import Avatar from "../shared/Avatar";

interface MessageBubbleProps {
  message: string;
  alignment: "left" | "right";
  avatarUrl: string;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  alignment,
  avatarUrl,
}) => {
  return (
    <article
      className={`flex gap-2.5 items-start px-3.5 py-3 w-full ${alignment === "right" ? "justify-end" : ""}`}
    >
      {alignment === "left" && (
        <Avatar
            size="sm"
            avatar={avatarUrl}
            showBorder={true}
            borderClassName="border-2 border-background"
            isLink
        />
      )}

      <p
        className={`flex-1 gap-2.5 p-2 max-w-lg text-base leading-normal shadow-sm min-h-[72px] min-w-32 text-slate-200 ${
          alignment === "left"
            ? "bg-gray-800 border-[solidpx] border-white border-opacity-50"
            : "bg-zinc-800 border-[solidpx] border-zinc-400"
        }`}
      >
        {message}
      </p>

      {alignment === "right" && (
        <Avatar
            size="sm"
            avatar={avatarUrl}
            showBorder={true}
            borderClassName="border-2 border-background"
            isLink
        />
      )}
    </article>
  );
};

export default MessageBubble;