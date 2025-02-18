import React from "react";

interface ChatInputProps {
  onSend: (message: string) => void;
  value: string;
  onChange: (value: string) => void;
}

const ChatInput = ({ onSend, value, onChange }: ChatInputProps) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim()) {
      onSend(value.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex space-x-2">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Type a little here...."
        className="flex-1 bg-wine text-foreground placeholder-gray-500 px-4 py-2 font-pixel text-sm border-2 border-Thunder"
      />
      <button
        type="submit"
        className="px-4 py-2 bg-green text-white font-pixel hover:bg-green-600 transition-colors"
      >
        <span className="sr-only">Send message</span>
        {/* <Send className="w-5 h-5" /> */}
        iconsend
      </button>
    </form>
  );
};

export default ChatInput;