import { Rank } from "./Match";

interface UserProfile {
    username: string;
    user: number;
    display_name: string;
    avatar: string;
    xp: number;
    level: number;
    rank: Rank;
    xp_progress: string;
    xp_to_next_level: string;
}
export default UserProfile;