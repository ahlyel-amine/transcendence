// front-end/src/components/settings/shared/FooterButtons.tsx
import React from "react";
import SaveButton from "./SaveButton";
import { Card } from "@/components/shared/Card";

interface FooterButtonsProps {
  isEdited: boolean;
  textSave?: string;
  onCancel: () => void;
  onSubmit: () => void;
  SaveclassName?: string;
  issubmit?: boolean;
}

export const FooterButtons: React.FC<FooterButtonsProps> = ({
  isEdited,
  onCancel,
  onSubmit,
  SaveclassName = "",
  textSave = "Save",
  issubmit = false,
}) => {
  return (
    <Card className="flex text-xl justify-end overflow-hidden gap-8 items-center px-8 py-6 mt-8 w-full whitespace-nowrap border-t-4 bg-zinc-500 bg-opacity-10 border-black border-opacity-20 min-h-28 shadow-[0px_4px_0px_rgba(255,255,255,0.2)] text-zinc-800 max-md:px-5 max-md:max-w-full">
      {isEdited && (
        <SaveButton text="Cancel" onClick={onCancel} className="bg-red px-6 w-[154px]" />
      )}
      <SaveButton
        text={textSave}
        onClick={onSubmit}
        className={` ${SaveclassName} ${
          isEdited ? "bg-green" : "bg-gray"
        } justify-center flex px-9`}
        disable={!isEdited || issubmit}
      />
    </Card>
  );
};
