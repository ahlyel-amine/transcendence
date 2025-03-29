import { atom, useAtom } from 'jotai';
import { apiGet, apiPatch, apiPut } from '@/app/utils/actions/apiActions';
import { GameSettings, Leaderboard } from '@/types/GameSettings';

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

/**
 * This atom is used to store the game settings object.
 * It is initialized with default values, but will fetch the actual settings from the backend when first used.
 * 
 * @returns {GameSettings} The game settings object.
 */
const gameSettingsAtom = atom<GameSettings | null>(null);



/** 
 * 
 * this atom is used to store leaderboard array of objects
 * 
 * @returns {Array} The leaderboard array of objects
 * **/
const leaderboardAtom = atom<Leaderboard[]>([]);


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
  const [leaderboard, setLeaderboard] = useAtom(leaderboardAtom);

  /**
   * This function is used to fetch the game settings from the backend.
   * 
   * @returns {GameSettings | null}
   */
  const fetchGameSettings = async () => {
    try {
      const settings = await apiGet('gameSettings', 'getGameSettings');
      if(settings)
      setGameSettings(settings);
      return settings;
    } catch (error) {
      console.error('Fetch game settings error:', error);
      return null;
    }
  };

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
    try {
      const updatedSettings = await apiPatch('gameSettings', 'updateGameSettings', settingsData);
      setGameSettings((prev) => ({ ...prev, ...updatedSettings }));
      fetchGameSettings();
      return { success: true, settings: updatedSettings };
    } catch (error) {
      console.error('Update game settings error:', error);
      return { success: false, error: 'Failed to update game settings' };
    }
  };

/** 
 * this is the leaderboard section
 * 
 * **/ 


/**
 * This hook is used to handle leaderboard.
 * It provides functions to fetch leaderboard data.
 *
 * @example
 * const {leaderboard, fetchLeaderboard} = useGameSettings();
 *
 * <Button onClick={fetchLeaderboard} />
 *
 * @returns {Object} An object containing the leaderboard and functions to handle leaderboard.
 * */
const fetchLeaderboard = async () => {
  try {
    const leaderboard = await apiGet('leaderboard', 'getLeaderboard');
    setLeaderboard(leaderboard);
    return leaderboard;
  } catch (error) {
    console.error('Fetch leaderboard error:', error);
    return [];
  }
};

  return {
    gameSettings,
    leaderboard,
    fetchLeaderboard,
    fetchGameSettings,
    updateGameSettings,
  };
}