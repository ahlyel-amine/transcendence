"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/shared/Card";
import PaddleAnim from "@/components/3dAnimations/PaddleAnim";
import { apiGet, apiPatch } from "@/app/utils/actions/apiActions";
import { showSuccessToast } from "@/app/utils/actions/toastActions";

interface GameSettingsType {
  player1Color: string;
  player2Color: string;
  lightOffsets: {
    x: number;
    y: number;
    z: number;
  };
  pixelSize: number;
}

// Default settings to use if API data is incomplete
const DEFAULT_SETTINGS: GameSettingsType = {
  player1Color: "#ffffff",
  player2Color: "#000000",
  lightOffsets: { x: 0, y: 1.5, z: 0 },
  pixelSize: 5,
};

// Interface to match the backend API format
interface ApiGameSettingsType {
  player1_color: string;
  player2_color: string;
  light_offsets: {  // Changed from lightOffsets to light_offsets
    x: number;
    y: number;
    z: number;
  };
  pixel_size: number;
}

// Convert from API format (snake_case) to frontend format (camelCase)
const convertFromApiFormat = (apiData: ApiGameSettingsType): GameSettingsType => {
  return {
    player1Color: apiData.player1_color || DEFAULT_SETTINGS.player1Color,
    player2Color: apiData.player2_color || DEFAULT_SETTINGS.player2Color,
    // Ensure light_offsets exists and has all required properties
    lightOffsets: {
      x: apiData.light_offsets?.x ?? DEFAULT_SETTINGS.lightOffsets.x,
      y: apiData.light_offsets?.y ?? DEFAULT_SETTINGS.lightOffsets.y,
      z: apiData.light_offsets?.z ?? DEFAULT_SETTINGS.lightOffsets.z,
    },
    pixelSize: apiData.pixel_size || DEFAULT_SETTINGS.pixelSize
  };
};

// Convert from frontend format (camelCase) to API format (snake_case)
const convertToApiFormat = (frontendData: GameSettingsType): ApiGameSettingsType => {
  return {
    player1_color: frontendData.player1Color,
    player2_color: frontendData.player2Color,
    light_offsets: {  // Ensure we're sending light_offsets, not lightOffsets
      x: frontendData.lightOffsets?.x ?? 0,
      y: frontendData.lightOffsets?.y ?? 1.5,
      z: frontendData.lightOffsets?.z ?? 0,
    },
    pixel_size: frontendData.pixelSize
  };
};

const GameSettings = () => {
  const [settings, setSettings] = useState<GameSettingsType>({...DEFAULT_SETTINGS});
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchInitialSettings = async () => {
      setIsInitializing(true);
      setError(null);
      try {
        const response = await apiGet("gameSettings", "getGameSettings");
        if (response) {
          // Convert response and merge with defaults for safety
          const convertedSettings = convertFromApiFormat(response);
          console.log("API response:", response);
          console.log("Converted settings:", convertedSettings);
          setSettings(convertedSettings);
        }
      } catch (err) {
        console.error("Error fetching settings:", err);
        setError("Failed to load initial settings.");
      } finally {
        setIsInitializing(false);
      }
    };

    fetchInitialSettings();
  }, []);

  const handleColorChange = (player: "player1Color" | "player2Color", value: string) => {
    setSettings((prev) => ({ ...prev, [player]: value }));
  };

  const handleLightChange = (axis: "x" | "y" | "z", value: number) => {
    setSettings((prev) => ({
      ...prev,
      lightOffsets: {
        ...(prev.lightOffsets || { x: 0, y: 1.5, z: 0 }),
        [axis]: value,
      },
    }));
  };

  const handlePixelSizeChange = (value: number) => {
    setSettings((prev) => ({ ...prev, pixelSize: value }));
  };

  const saveSettings = async () => {
    if (isLoading) return; // Prevent multiple saves

    setIsLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // Convert to API format before sending
      const apiFormatSettings = convertToApiFormat(settings);
      console.log("Sending settings to API:", apiFormatSettings);
      const response = await apiPatch("gameSettings", "updateGameSettings", apiFormatSettings);
      
      if (response.pixel_size) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      } else {
        setError("Failed to save settings. Please try again.");
      }
    } catch (err) {
      setError("An error occurred while saving settings.");
      console.error("Error saving settings:", err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isInitializing) {
    return (
      <div className="text-white text-center p-8">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-8 w-48 bg-wisteria/20 rounded mb-4"></div>
          <div className="h-4 w-64 bg-wisteria/20 rounded"></div>
        </div>
      </div>
    );
  }

  // Safeguard against undefined properties
  const safeSettings = {
    ...DEFAULT_SETTINGS,
    ...settings,
    lightOffsets: {
      ...DEFAULT_SETTINGS.lightOffsets,
      ...(settings.lightOffsets || {}),
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-white">Game Settings</h1>
        <button
          onClick={saveSettings}
          disabled={isLoading}
          className="px-6 py-2 bg-wine text-white rounded-md hover:bg-opacity-90 transition-all disabled:opacity-50 flex items-center"
        >
          {isLoading ? (
            <>
              <span className="inline-block h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></span>
              Saving...
            </>
          ) : "Save Changes"}
        </button>
      </div>

      {error && (
        <div className="bg-red text-white p-4 rounded-md">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green text-white p-4 rounded-md flex items-center">
          <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          Settings saved successfully!
        </div>
      )}

      <Card className="p-6 space-y-6">
        <h2 className="text-2xl font-semibold text-white">Player Colors</h2>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <label className="block text-white">Player 1 Color</label>
            <div className="flex items-center gap-4">
              <input
                type="color"
                value={safeSettings.player1Color}
                onChange={(e) => handleColorChange("player1Color", e.target.value)}
                className="w-10 h-10 rounded cursor-pointer"
              />
              <input
                type="text"
                value={safeSettings.player1Color}
                onChange={(e) => handleColorChange("player1Color", e.target.value)}
                className="bg-background border border-wisteria rounded px-3 py-2 text-white"
              />
            </div>
          </div>
          
          <div className="space-y-3">
            <label className="block text-white">Player 2 Color</label>
            <div className="flex items-center gap-4">
              <input
                type="color"
                value={safeSettings.player2Color}
                onChange={(e) => handleColorChange("player2Color", e.target.value)}
                className="w-10 h-10 rounded cursor-pointer"
              />
              <input
                type="text"
                value={safeSettings.player2Color}
                onChange={(e) => handleColorChange("player2Color", e.target.value)}
                className="bg-background border border-wisteria rounded px-3 py-2 text-white"
              />
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-6 space-y-6">
        <h2 className="text-2xl font-semibold text-white">Light Position</h2>
        
        <div className="grid md:grid-cols-3 gap-6">
          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-white">X Offset: {safeSettings.lightOffsets.x.toFixed(1)}</label>
              <span className="text-gray-400">(-2 to 2)</span>
            </div>
            <input
              type="range"
              min="-2"
              max="2"
              step="0.1"
              value={safeSettings.lightOffsets.x}
              onChange={(e) => handleLightChange("x", parseFloat(e.target.value))}
              className="w-full accent-wine"
            />
          </div>
          
          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-white">Y Offset: {safeSettings.lightOffsets.y.toFixed(1)}</label>
              <span className="text-gray-400">(1 to 2)</span>
            </div>
            <input
              type="range"
              min="1"
              max="2"
              step="0.1"
              value={safeSettings.lightOffsets.y}
              onChange={(e) => handleLightChange("y", parseFloat(e.target.value))}
              className="w-full accent-wine"
            />
          </div>
          
          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-white">Z Offset: {safeSettings.lightOffsets.z.toFixed(1)}</label>
              <span className="text-gray-400">(-1 to 1)</span>
            </div>
            <input
              type="range"
              min="-1"
              max="1"
              step="0.1"
              value={safeSettings.lightOffsets.z}
              onChange={(e) => handleLightChange("z", parseFloat(e.target.value))}
              className="w-full accent-wine"
            />
          </div>
        </div>
      </Card>

      <Card className="p-6 space-y-6">
        <h2 className="text-2xl font-semibold text-white">Visual Style</h2>
        
        <div className="space-y-3">
          <div className="flex justify-between">
            <label className="text-white">Pixel Size: {safeSettings.pixelSize}</label>
            <span className="text-gray-400">(1 to 10)</span>
          </div>
          <div className="flex items-center gap-4">
            <input
              type="range"
              min="1"
              max="10"
              step="1"
              value={safeSettings.pixelSize}
              onChange={(e) => handlePixelSizeChange(parseInt(e.target.value))}
              className="w-full accent-wine"
            />
            <div className="bg-wisteria rounded p-2 w-12 text-center">
              {safeSettings.pixelSize}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default GameSettings;