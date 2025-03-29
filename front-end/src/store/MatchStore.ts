import { atom, useAtom } from "jotai";
import { apiGet } from "@/app/utils/actions/apiActions";
import Match from "@/types/Match";
import { useProfile } from "./profileStore";
import { map, set } from "zod";

/**
 * This atom is used to store the match history of the user.
 * It is initialized with an empty array.
 *
 * @returns {Array} The match history of the user.
 */
const matchHistoryAtom = atom<any[]>([]);

/**
 * This atom is used to store the match history against a specific opponent.
 * It is initialized with an empty array.
 *
 * @returns {Array} The match history against a specific opponent.
 */
const matchAgainstHistoryAtom = atom<any[]>([]);

/**
 * This hook is used to handle user match history.
 * It provides functions to get all match history and match history against a specific opponent.
 *
 * @example
 * const { getMatchHistory } = useMatches();
 *
 * <Button onClick={getMatchHistory} />
 *
 * @returns {Object} An object containing the match history, match history against a specific opponent, and functions to handle match history.
 */
export function useMatches() {
  const currentuserId = useProfile().userProfile?.username;
  const [matchAgainstHistory, setMatchAgainstHistory] = useAtom(
    matchAgainstHistoryAtom
  );
  const [matchHistory, setMatchHistory] = useAtom(matchHistoryAtom);

  /**
   * This function is used to get the match history of the user.
   *
   * @returns {Array} The match history of the user.
   */
  const getMatchHistory = async () => {
    try {
      const matches = await apiGet("Matches", "getMatchHistory");
      setMatchHistory(matches);
      return matches;
    } catch (error) {
      console.error("Get match history error:", error);
      return [];
    }
  };

  /**
   * This function is used to get the match history against a specific opponent.
   *
   * @param {string} opponent The username of the opponent.
   * @returns {Array} The match history against the specified opponent.
   */
  const getMatchAgainstHistory = async (opponent: string) => {
    try {
      const matches = await apiGet("Matches", "getMatchAgainst", opponent);
      setMatchAgainstHistory(matches);
      return matches;
    } catch (error) {
      console.error("Get match against history error:", error);
      return [];
    }
  };

  /**
   * this fuction is used to get all history of an specific user
   * @param {string} username The username of the opponent.
   *
   * @returns {Array} The match history against the specified opponent.
   *
   * */
  const getUserMatchHistory = async (username: string) => {
    try {
      const matches = await apiGet("Matches", "getUserMatchHistory", username);
      return matches;
    } catch (error) {
      console.error("Get match against history error:", error);
      return [];
    }
  };

  /**
   * this function is used to get match against an opponent
   * @param {string} opponent The username of the opponent.
   *  **/
  const getMatchAgainstOpponent = async (opponent: string) => {
    try {
      const matches = await apiGet("Matches", "getMatchAgainst", opponent);
      setMatchAgainstHistory(matches);
      return matches;
    } catch (error) {
      console.error("Get match against history error:", error);
      return [];
    }
  };

  const winAgainst = async (opponent: string) => {
    const matches = await getMatchAgainstHistory(opponent);
    const wins = matches.filter((match: any) => isWin(match));

    return wins.length;
  };

  const loseAgainst = async (opponent: string) => {
    const matches = await getMatchAgainstHistory(opponent);
    const loses = matches.filter((match: any) => !isWin(match));

    return loses.length;
  };

  const drawAgainst = async (opponent: string) => {
    const matches = await getMatchAgainstHistory(opponent);
    const wins = matches.filter(
      (match: any) => match.player1_score === match.player2_score
    );
    return wins.length;
  };

  const getWinRateAgainst = async (opponent: string) => {
    const wins = await winAgainst(opponent);
    const loses = await loseAgainst(opponent);
    const draws = await drawAgainst(opponent);
    const total = wins + loses + draws;
    return total === 0 ? 0 : (wins / total) * 100;
  };

  const getLoseRateAgainst = async (opponent: string) => {
    const wins = await winAgainst(opponent);
    const loses = await loseAgainst(opponent);
    const draws = await drawAgainst(opponent);
    const total = wins + loses + draws;
    return total === 0 ? 0 : (loses / total) * 100;
  };

  const getDrawRateAgainst = async (opponent: string) => {
    const wins = await winAgainst(opponent);
    const loses = await loseAgainst(opponent);
    const draws = await drawAgainst(opponent);
    const total = wins + loses + draws;
    return total === 0 ? 0 : (draws / total) * 100;
  };

  const isWin = (match: Match) => {
    if (match.player_1_username === currentuserId) {
      return match.player1_score > match.player2_score;
    } else {
      return match.player1_score < match.player2_score;
    }
  };

  const isWinlg = (matches: Match[]) => {
    matches.filter((match) => {
      if (match.player_1_username === currentuserId) {
        return match.player1_score > match.player2_score;
      } else {
        return match.player1_score < match.player2_score;
      }
    });
  };

  const getWinRate = async (matches: Match[]) => {
    const wins = matches.filter((match) => isWin(match));
    const loses = matches.filter((match) => !isWin(match));
    const draws = matches.filter(
      (match: Match) => match.player1_score === match.player2_score
    );
    const total = wins.length + loses.length + draws.length;
    if (total === 0) return 0;
    return Math.round((wins.length / total) * 100);
  };

  const getLoseRate = async (matches: Match[]) => {
    const wins = matches.filter((match) => isWin(match));
    const loses = matches.filter((match) => !isWin(match));
    const draws = matches.filter(
      (match: Match) => match.player1_score === match.player2_score
    );
    const total = wins.length + loses.length + draws.length;
    return total === 0 ? 0 : Math.round((loses.length / total) * 100);
  };

  const getDrawRate = async (matches: Match[]) => {
    const wins = matches.filter((match) => isWin(match));
    const loses = matches.filter((match) => !isWin(match));
    const draws = matches.filter(
      (match: Match) => match.player1_score === match.player2_score
    );
    const total = wins.length + loses.length + draws.length;
    return total === 0 ? 0 : (draws.length / total) * 100;
  };

  return {
    matchHistory,
    matchAgainstHistory,
    getMatchHistory,
    getMatchAgainstHistory,
    winAgainst,
    loseAgainst,
    drawAgainst,
    getWinRateAgainst,
    getLoseRateAgainst,
    getDrawRateAgainst,
    getWinRate,
    getLoseRate,
    getDrawRate,
    getMatchAgainstOpponent,
    getUserMatchHistory,
    isWin,
  };
}
