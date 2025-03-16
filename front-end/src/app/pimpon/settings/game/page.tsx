"use client";

import { useState } from "react";
import { Card } from "@/components/shared/Card";
import PaddleAnim from "@/components/3dAnimations/PaddleAnim";

const GameSettings = () => {
  const [settings, setSettings] = useState({
    player1Color: "#50ff80",
    player2Color: "#8050ff",
    lightOffsets: {
      x: 1, // -2 to 2
      y: 2, // 1 to 2
      z: 0, // -1 to 1
    },
    pixelSize: 1, // 1 to 10
  });

  const handleColorChange = (player: "player1Color" | "player2Color", value: string) => {
    setSettings({ ...settings, [player]: value });
  };

  const handleLightChange = (axis: "x" | "y" | "z", value: number) => {
    setSettings({
      ...settings,
      lightOffsets: {
        ...settings.lightOffsets,
        [axis]: value,
      },
    });
  };

  const handlePixelSizeChange = (value: number) => {
    setSettings({ ...settings, pixelSize: value });
  };

  const saveSettings = () => {
    // Save settings to backend or localStorage
    console.log("Saved settings:", settings);
    // Implement actual saving logic
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-white">Game Settings</h1>
        <button
          onClick={saveSettings}
          className="px-6 py-2 bg-wine text-white rounded-md hover:bg-opacity-90 transition-all"
        >
          Save Changes
        </button>
      </div>

      <Card className="p-6 space-y-6">
        <h2 className="text-2xl font-semibold text-white">Player Colors</h2>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <label className="block text-white">Player 1 Color</label>
            <div className="flex items-center gap-4">
              <input
                type="color"
                value={settings.player1Color}
                onChange={(e) => handleColorChange("player1Color", e.target.value)}
                className="w-10 h-10 rounded cursor-pointer"
              />
              <input
                type="text"
                value={settings.player1Color}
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
                value={settings.player2Color}
                onChange={(e) => handleColorChange("player2Color", e.target.value)}
                className="w-10 h-10 rounded cursor-pointer"
              />
              <input
                type="text"
                value={settings.player2Color}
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
              <label className="text-white">X Offset: {settings.lightOffsets.x}</label>
              <span className="text-gray-400">(-2 to 2)</span>
            </div>
            <input
              type="range"
              min="-2"
              max="2"
              step="0.1"
              value={settings.lightOffsets.x}
              onChange={(e) => handleLightChange("x", parseFloat(e.target.value))}
              className="w-full accent-wine"
            />
          </div>
          
          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-white">Y Offset: {settings.lightOffsets.y}</label>
              <span className="text-gray-400">(1 to 2)</span>
            </div>
            <input
              type="range"
              min="1"
              max="2"
              step="0.1"
              value={settings.lightOffsets.y}
              onChange={(e) => handleLightChange("y", parseFloat(e.target.value))}
              className="w-full accent-wine"
            />
          </div>
          
          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-white">Z Offset: {settings.lightOffsets.z}</label>
              <span className="text-gray-400">(-1 to 1)</span>
            </div>
            <input
              type="range"
              min="-1"
              max="1"
              step="0.1"
              value={settings.lightOffsets.z}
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
            <label className="text-white">Pixel Size: {settings.pixelSize}</label>
            <span className="text-gray-400">(1 to 10)</span>
          </div>
          <div className="flex items-center gap-4">
            <input
              type="range"
              min="1"
              max="10"
              step="1"
              value={settings.pixelSize}
              onChange={(e) => handlePixelSizeChange(parseInt(e.target.value))}
              className="w-full accent-wine"
            />
            <div className="bg-wisteria rounded p-2 w-12 text-center">
              {settings.pixelSize}
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-white">Game Preview</h2>
          <div className="text-sm text-gray-400">Changes appear in real-time</div>
        </div>
        
        <div className="mt-6 bg-black h-64 rounded-md flex items-center justify-center">
          {/* This would be replaced with an actual game preview component */}
          {/* <div className="text-white text-center">
            <p>Game Preview</p>
            <p className="text-xs mt-2">Preview would render here with current settings</p>
          </div> */}
          <PaddleAnim className="h-full w-full" />
        </div>
      </Card>
    </div>
  );
};

export default GameSettings;