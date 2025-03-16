import React from "react";
import Image from "next/image";

interface QRCodeDisplayProps {
  qrCode: string | null;
  onDone: () => void;
}

export default function QRCodeDisplay({ qrCode, onDone }: QRCodeDisplayProps) {
  return (
    <div className="flex flex-col items-center space-y-6">
      <h3 className="text-xl font-semibold text-white">Scan QR Code</h3>
      <p className="text-center text-white mb-4">
        Make sure you scan the QR code with your authenticator app before continuing.
      </p>
      <div className="flex justify-center">
        <div className="p-2 bg-white rounded-lg">
          {qrCode ? (
            <Image
              src={`data:image/png;base64,${qrCode}`}
              alt="2FA QR Code"
              width={256}
              height={256}
              className="w-64 h-64"
            />
          ) : (
            <p className="text-center text-gray">Loading QR code...</p>
          )}
        </div>
      </div>

      <button
        onClick={onDone}
        className="bg-green text-white px-4 py-2 rounded-md hover:bg-blue w-1/2 flex justify-center items-center"
      >
        Done
      </button>
    </div>
  );
}