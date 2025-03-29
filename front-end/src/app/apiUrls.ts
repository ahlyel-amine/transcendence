
const SOCKET_HOST = process.env.SOCKET_HOST_URL
const API_HOST = process.env.API_HOST_URL
const SOCKET = `${SOCKET_HOST}/ws`;
const BASE_URL = `${API_HOST}/api`;
const apiUrls = {
  // 2FA Endpoints
  twoFactorAuth: {
    /**
     * GET - Generate 2FA backup codes
     */
    generate2faBackupCode: () => `${BASE_URL}/2fa/api/2fa_backup/`, // Method: GET

    /**
     * DELETE - Disable 2FA for a user
     * @param {string} user - The user ID
     */
    disable2fa: (user: string) =>
      `${BASE_URL}/2fa/api/2fa_disable/`, // Method: DELETE

    /**
     * GET - Generate 2FA QR code
     */
    generate2faQrCode: () => `${BASE_URL}/2fa/api/2fa_setup/`, // Method: GET

    /**
     * GET - Check user’s 2FA status
     * @param {string} user - The username
     */
    check2faStatus: (user: string) =>
      `${BASE_URL}/2fa/api/2fa_stat/`, // Method: GET

    /**
     * POST - Verify one-time 2FA code
     */
    verify2faCode: () => `${BASE_URL}/2fa/api/2fa_verification/`, // Method: POST
  },

  // User Activation & Authentication Endpoints
  auth: {
    /**
     * POST - Activate inactive user
     */
    activateUser: () => `${BASE_URL}/activate/`, // Method: POST

    /**
     * POST - Login user
     */
    loginUser: () => `${BASE_URL}/auth/login/`, // Method: POST

    /**
     * POST - Logout user
     */
    logoutUser: () => `${BASE_URL}/auth/logout/`, // Method: POST

    /**
     * GET - Refresh token or session
     */
    refreshToken: () => `${BASE_URL}/auth/refresh/`, // Method: GET

    /**
     * POST - Reset password
     */
    resetPassword: () => `${BASE_URL}/auth/reset_password/`, // Method: POST

    /**
     * POST - Confirm reset password
     */
    confirmResetPassword: () => `${BASE_URL}/auth/reset_password_confirm/`, // Method: POST

    /**
     * POST - Change password
     */
    changePassword: () => `${BASE_URL}/auth/change_password/`, // Method: POST
  },

  // Friends Management
  friends: {
    /**
     * GET - Get all friends
     */
    getFriends: () => `${BASE_URL}/friends/`, // Method: GET

    /**
     * POST - Accept friend request
     * @param {string} username - The username of the friend request to accept
     */
    acceptFriendRequest: (username: string) =>
      `${BASE_URL}/friends/accept/${username}/`, // Method: POST

    /**
     * POST - Block a friend
     * @param {string} username - The username of the friend to block
     */
    blockFriend: (username: string) =>
      `${BASE_URL}/friends/block/${username}/`, // Method: POST

    /**
     * GET - List blocked friends
     */
    getBlockedFriends: () => `${BASE_URL}/friends/blocked/`, // Method: GET

    /**
     * GET - List received friend requests
     */
    getReceivedFriendRequests: () => `${BASE_URL}/friends/recieved/`, // Method: GET

    /**
     * GET - List sent friend requests
     */
    getSentFriendRequests: () => `${BASE_URL}/friends/sent/`, // Method: GET

    /**
     * POST - Unblock a friend
     * @param {string} username - The username of the friend to unblock
     */
    unblockUser: (username: string) =>
      `${BASE_URL}/friends/unblock/${username}/`, // Method: POST

    /**
     * POST - Send a friend request
     * @param {string} id - The user ID
     */
    sendFriendRequest: (id: string) => `${BASE_URL}/friends/${id}/`, // Method: POST

    /**
     * DELETE - Delete/reject a friend request
     * @param {string} id - The user ID of the friend or friend request to delete or reject
     */
    deleteFriendRequest: (id: string) => `${BASE_URL}/friends/${id}/`, // Method: DELETE
  },

  // Messages
  chat: {
    /**
     * GET - Get messages for a user
     * @param {number} username - The user ID you're chatting with
     */
    getMessages: (username: number) => `${BASE_URL}/messages/?username=${username}`, // Method: GET

    /**
     * GET - Get chat users
     */
    getChatUsers: () => `${BASE_URL}/chat_users/`, // Method: GET

    /**
     * GET - Get chat friends
     */
    getChatFriends: () => `${BASE_URL}/chat_friends/`, // Method: GET

    /** 
     * websocket - send chat messages
     * @param {string} username - The user ID you're chatting with
     * @param {string} obj - The message object as body
     * **/
    sendChatMessage: (username: string) => `${SOCKET}/chat/${username}/`, // Method: websocket
  },

  // OAuth
  oauth: {
    /**
     * GET - OAuth callback
     * @param {string} param - OAuth provider param ('42', 'google', 'github')
     * @param {string} code - The OAuth callback code
     */
    oauthCallback: (param: string, code: string) =>
      `${BASE_URL}/oauth/${param}/callback/login/?code=${code}`, // Method: GET

    /**
     * GET - OAuth login URL (for 42, Google, or GitHub)
     * @param {string} param - OAuth provider param ('42', 'google', 'github')
     */
    oauthLogin: (param: string) => `${BASE_URL}/oauth/${param}/login/`, // Method: GET
  },

  // Profile
  profile: {
    /**
     * GET - Retrieve profile information
     */
    getProfile: () => `${BASE_URL}/profile/`, // Method: GET

    /**
     * PUT - Update profile
     */
    updateProfile: () => `${BASE_URL}/profile/`, // Method: PUT

    /**
     * DELETE - Delete profile
     */
    deleteProfile: () => `${BASE_URL}/profile/`, // Method: DELETE

    /**
     * GET - List all profiles
     * @param {string} search - A search term (optional)
     */
    listAllProfiles: (search?: string) =>
      `${BASE_URL}/profiles/${search ? `?search=${search}` : ""}`, // Method: GET

    /**
     * GET - Retrieve specific user profile
     * @param {string} username - The username of the profile to retrieve
     */
    getSpecificProfile: (username: string) =>
      `${BASE_URL}/profiles/${username}/`, // Method: GET

    /**
     * POST - Update avatar profile
     */
    updateAvatar: () => `${BASE_URL}/upload_avatar/`, // Method: POST
  },

  // User Registration
  registration: {
    /**
     * POST - Register a new user
     */
    registerUser: () => `${BASE_URL}/register/`, // Method: POST
  },

  // Game Settings
  gameSettings: {
    /**
     * GET - Get game settings
     */
    getGameSettings: () => `${BASE_URL}/game_settings/`, // Method: GET

    /**
     * PATCH - Update game settings
     */
    updateGameSettings: () => `${BASE_URL}/game_settings/`, // Method: PATCH
  },

  // Game
  game: {
    matchmaking: (gameMode: string) => `${SOCKET}/matchmaking/${gameMode}/`, // Method: websocket

    joinGame: (gameId: string) => `${SOCKET}/game/${gameId}/`, // Method: websocket

    joinTournament: (tournamentId: string) => `${SOCKET}/tournament/${tournamentId}/`, // Method: websocket
  },

  // Leaderboard
  leaderboard: {
    /**
     * GET - Get leaderboard
     */
    getLeaderboard: () => `${BASE_URL}/leaderboard/`, // Method: GET


  },

  // Match History
  Matches: {
    /**
     * GET - Get match history
     */
    getMatchHistory: () => `${BASE_URL}/match_history/`, // Method: GET
  
  
  // Match against a user
    /**
     * GET - Get match history
     * @param {string} opponent - The opponent's username
     */
    getMatchAgainst: (opponent: string) => `${BASE_URL}/match_history/?opponent=${opponent}`, // Method: GET

    /**
     * GET - Get match history
     * @param {string} username - The opponent's username
     */
    getUserMatchHistory: (username: string) => `${BASE_URL}/match_history/${username}/`, // Method: GET

  },

  // Notifications
  notifications: {
    /**
     * GET - Get notifications
     */
    getNotifications: () => `${BASE_URL}/notifications/`, // Method: GET

    /**
     * websocket - to get real-time notifications
     * 
     *  **/
    getNotificationsWebsocket: () => `${SOCKET}/notifications/`, // Method: websocket
  },



  // Test
  test: {
    /**
     * GET - Test endpoint
     */
    testEndpoint: () => console.log("test"), // Method: GET
  },
};

export default apiUrls;