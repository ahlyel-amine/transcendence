import React from "react";

interface BackupCodesDisplayProps {
  backupCodes: string[];
  onDone: () => void;
}

export default function BackupCodesDisplay({ backupCodes,onDone }: BackupCodesDisplayProps) {
  const handleDownloadBackupCodes = () => {
    const blob = new Blob([backupCodes.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "2fa-backup-codes.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  if(backupCodes.length === 0){
    return null;
  }
  return (
        <>
          <h2 className="text-xl text-white">Your 2FA backup codes:</h2>
          <div className="flex flex-col p-8 items-center justify-between space-y-4">
          <button
            onClick={handleDownloadBackupCodes}
            className="bg-blue text-white px-4 py-2  hover:bg-green"
          >
            Download Backup Codes
          </button>
          <button
            className="bg-green text-white px-4 py-2  hover:bg-blue"
            onClick={onDone}
          >
            Done
          </button>
          </div>
        </>
  );
}