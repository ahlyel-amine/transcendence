
const BASE_URL = 'http://localhost:8000/api';
const apiUrls = {
    // 2FA Endpoints
    twoFactorAuth: {
        /** 
         * GET - Generate 2FA backup codes
         * @param {string} id - The user ID
         */
        generate2faBackupCode: (id: string) => `${BASE_URL}/2fa/api/2fa_backup/${id}/`, // Method: GET

        /** 
         * DELETE - Disable 2FA for a user 
         * @param {string} userId - The user ID
         */
        disable2fa: (userId: string) => `${BASE_URL}/2fa/api/2fa_disable/?user_id=${userId}`, // Method: DELETE

        /** 
         * GET - Generate 2FA QR code 
         * @param {string} id - The user ID
         */
        generate2faQrCode: (id: string) => `${BASE_URL}/2fa/api/2fa_setup/${id}/`, // Method: GET

        /** 
         * GET - Check user’s 2FA status 
         * @param {string} userName - The username
         */
        check2faStatus: (userName: string) => `${BASE_URL}/2fa/api/2fa_stat/?user_name=${userName}`, // Method: GET

        /** 
         * POST - Verify one-time 2FA code 
         */
        verify2faCode: () => `${BASE_URL}/2fa/api/2fa_verification/`, // Method: POST
    },

    // User Activation & Authentication Endpoints
    auth: {
        /** 
         * POST - Activate inactive user
         * @prtam {string} email - The user's email
         */
        activateUser: () => `${BASE_URL}/activate/`, // Method: POST

        /** 
         * POST - Login user 
         * @param {object} data -{email: string || username : string, password: string}
         */
        loginUser: () => `${BASE_URL}/auth/login/`, // Method: POST

        /** 
         * POST - Logout user 
         */
        logoutUser: () => `${BASE_URL}/auth/logout/`, // Method: POST

        /** 
         * GET - Refresh token or session 
         * @param {string} refreshToken - The refresh token
         */
        refreshToken: () => `${BASE_URL}/auth/refresh/`, // Method: GET

        /** 
         * POST - Reset password 
         * @param {string} email - The user's email
         */
        resetPassword: () => `${BASE_URL}/auth/reset_password/`, // Method: POST

        /** 
         * POST - Confirm reset password 
         * @param {object} data - {email: string, token: string, new_password: string}
         */
        confirmResetPassword: () => `${BASE_URL}/auth/reset_password_confirm/`, // Method: POST
    },

    // Friends Management
    friends: {
        /** 
         * GET - Get all friends 
         */
        getFriends: () => `${BASE_URL}/friends/`, // Method: GET

        /** 
         * PUT - Accept friend request 
         * @param {string} id - The user ID of the friend request to accept
         */
        acceptFriendRequest: (id: string) => `${BASE_URL}/friends/accept/${id}/`, // Method: PUT

        /** 
         * PUT - Block a friend 
         * @param {string} id - The user ID of the friend to block
         */
        blockFriend: (id: string) => `${BASE_URL}/friends/block/${id}/`, // Method: PUT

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
         * PUT - Unblock a friend 
         * @param {string} id - The user ID of the friend to unblock
         */
        unblockUser: (id: string) => `${BASE_URL}/friends/unblock/${id}/`, // Method: PUT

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
    messages: {
        /** 
         * GET - Get messages for a user 
         * @param {number} userId - The user ID you're chatting with
         */
        getMessages: (userId: number) => `${BASE_URL}/messages/?user_id=${userId}`, // Method: GET
    },

    // OAuth
    oauth: {
        /** 
         * GET - OAuth callback 
         * @param {string} param - OAuth provider param ('42', 'google', 'github')
         * @returns {string} - The OAuth callback code
         */
        oauthCallback: (param: string , code :string) => `${BASE_URL}/oauth/${param}/callback/login?code=${code}`, // Method: GET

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
         */
        listAllProfiles: () => `${BASE_URL}/profiles/`, // Method: GET
    },

    // User Registration
    registration: {
        /** 
         * POST - Register a new user 
         */
        registerUser: () => `${BASE_URL}/register/`, // Method: POST
    },

    test: {
        /** 
         * GET - Test endpoint 
         */
        testEndpoint: () => console.log("test"), // Method: GET
    },
};

export default apiUrls;
