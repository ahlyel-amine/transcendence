import { atom, useAtom } from 'jotai';
import { apiGet, apiPut } from '@/app/utils/actions/apiActions';
import { useEffect } from 'react';

/**
 * This interface defines the shape of the game settings object.
 * 
 * @typedef {Object} GameSettings
 * @property {string} player1Color The color for player 1.
 * @property {string} player2Color The color for player 2.
 * @property {Object} lightOffsets The light offsets for the game.
 * @property {number} lightOffsets.x The x-axis offset.
 * @property {number} lightOffsets.y The y-axis offset.
 * @property {number} lightOffsets.z The z-axis offset.
 * @property {number} pixelSize The pixel size for the game.
 */
interface GameSettings {
  player1Color: string;
  player2Color: string;
  lightOffsets: {
    x: number;
    y: number;
    z: number;
  };
  pixelSize: number;
}

/**
 * This atom is used to store the game settings object.
 * It is initialized with default values, but will fetch the actual settings from the backend when first used.
 * 
 * @returns {GameSettings} The game settings object.
 */
const gameSettingsAtom = atom<GameSettings | null>(null);

/**
 * This hook is used to handle game settings.
 * It provides functions to fetch game settings, update game settings, and save game settings.
 * 
 * @example
 * const {gameSettings, fetchGameSettings} = useGameSettings();
 *
 * <Button onClick={fetchGameSettings} />
 * 
 * @returns {Object} An object containing the game settings and functions to handle game settings.
 */
export function useGameSettings() {
  const [gameSettings, setGameSettings] = useAtom(gameSettingsAtom);

  /**
   * This function is used to fetch the game settings from the backend.
   * 
   * @returns {GameSettings | null}
   */
  const fetchGameSettings = async () => {
    try {
    //   const settings = await apiGet('gameSettings', 'getGameSettings');
    const settings = {
        player1Color: "#50ff80",
        player2Color: "#8050ff",
        lightOffsets: {
            x: 1, // -2 to 2
            y: 2, // 1 to 2
            z: 0, // -1 to 1
            },
        pixelSize: 1, // 1 to 10
    };
      setGameSettings(settings);
      return settings;
    } catch (error) {
      console.error('Fetch game settings error:', error);
      return null;
    }
  };

  /**
   * Automatically fetch the game settings data when the hook is used, if the data is not already loaded.
   */
  useEffect(() => {
    if (!gameSettings) {
      fetchGameSettings();
    }
  }, [gameSettings]);

  /**
   * This function is used to update the game settings.
   * 
   * @param {Partial<GameSettings>} settingsData The settings data to update.
   * @example 
   * <Button onClick={() => updateGameSettings({player1Color: '#ff0000'})} />
   * 
   * @returns {Object} An object containing the success status and an error message if the update fails.
   */
  const updateGameSettings = async (settingsData: Partial<GameSettings>) => {
    // try {
    //   const updatedSettings = await apiPut('gameSettings', 'updateGameSettings', settingsData);
    //   setGameSettings((prev) => ({ ...prev, ...updatedSettings }));
    //   return { success: true, settings: updatedSettings };
    // } catch (error) {
    //   console.error('Update game settings error:', error);
    //   return { success: false, error: 'Failed to update game settings' };
    // }
  };

  /**
   * This function is used to save the game settings to the backend.
   * 
   * @returns {Object} An object containing the success status and an error message if the save fails.
   */
  const saveGameSettings = async () => {
    // try {
    //   await apiPut('gameSettings', 'saveGameSettings', gameSettings);
    //   return { success: true };
    // } catch (error) {
    //   console.error('Save game settings error:', error);
    //   return { success: false, error: 'Failed to save game settings' };
    // }
  };

  return {
    gameSettings,
    fetchGameSettings,
    updateGameSettings,
    saveGameSettings,
  };
}