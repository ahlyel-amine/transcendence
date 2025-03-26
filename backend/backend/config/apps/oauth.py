import os

OAUTH2_PROVIDER = {
    "ACCESS_TOKEN_EXPIRE_SECONDS": 36000,
    "AUTHORIZATION_CODE_EXPIRE_SECONDS": 600,
    "CLIENT_ID_GENERATOR_CLASS": "oauth2_provider.generators.ClientIdGenerator",
    "CLIENT_SECRET_GENERATOR_CLASS": "oauth2_provider.generators.ClientSecretGenerator",
    "OAUTH2_BACKEND_CLASS": "oauth2_provider.oauth2_backends.OAuthLibCore",
    "SCOPES": {"read": "Read scope", "write": "Write scope"},
}

AUTH_PROVIDERS = {
    "github": {
        "LOGIN_URL_PARAMS": {
            "client_id": os.environ["GITHUB_CLIENT_ID"],
            "redirect_uri": f"{os.environ["HOST_URL"]}/login/callback",
            "response_type": "code",
            "scope": "openid profile email",
            "code_challenge": "",
            "code_challenge_method": "S256",
        },
        "authoz_url": "https://github.com/login/oauth/authorize",
        "client_secret": os.environ["GITHUB_CLIENT_SECRET"],
        "token_url": "https://github.com/login/oauth/access_token",
        "user_info_url": "https://api.github.com/user",
        "user_info": {
            "username": "login",
            "email": "email",
            "avatar": ["avatar_url"],
        },
    },
    "google": {
        "LOGIN_URL_PARAMS": {
            "client_id": os.environ["GOOGLE_CLIENT_ID"],
            "redirect_uri": f"{os.environ["HOST_URL"]}/login/callback",
            "response_type": "code",
            "scope": "openid profile email",
            "code_challenge": "",
            "code_challenge_method": "S256",
        },
        "authoz_url": "https://accounts.google.com/o/oauth2/auth",
        "client_secret": os.environ["GOOGLE_CLIENT_SECRET"],
        "token_url": "https://oauth2.googleapis.com/token",
        "user_info_url": "https://www.googleapis.com/oauth2/v2/userinfo",
        "user_info": {
            "username": "name",
            "email": "email",
            "avatar": ["picture"],
        },
    },
    "42": {
        "LOGIN_URL_PARAMS": {
            "client_id": os.environ["FORTYTWO_CLIENT_ID"],
            "redirect_uri": f"{os.environ["HOST_URL"]}/login/callback",
            "response_type": "code",
            "scope": "public",
            "state": "42",
        },
        "authoz_url": "https://api.intra.42.fr/oauth/authorize",
        "client_id": os.environ["FORTYTWO_CLIENT_ID"],
        "client_secret": os.environ["FORTYTWO_CLIENT_SECRET"],
        "token_url": "https://api.intra.42.fr/oauth/token",
        "user_info_url": "https://api.intra.42.fr/v2/me/",
        "user_info": {
            "username": "login",
            "email": "email",
            "avatar": ["image", "versions", "small"],
        },
    },
}
