# User Management

- That Service is responsible of managing users and their profiles, friendships, game stats as well as user match history.

## Models

- `User`: A custom model represents a user in the system, each user has a username, email and password.

- `Profile`: Representing the user's profile, each profile mapped with a user and no profile can be associated with more then **one user**. Every Profile has it associated user's instance as well as display_name, xp and level gained by playing games and avatar(profile picture).

- `Stats`: A model representing user's game statistics, by the end of each game a stat instance get created and associated to each player.

- `Friendship`: This model represents a friendship between two users. Each friendship has a creator (the user who initiated the friendship) and a friend (the user who was added as a friend) as well as the friendship status whether *PENDING* or *ACCEPTED* notice that the model has two bools refers to whether is blocked by the friendship creator or the other part.

- `MatchHistory`: This model represents a user's match history. Each match history entry is associated with a user and includes the match result and the date of the match.

## ENDPOINTS

- `Regestration`: The *register/* endpoint serve the purpose of creating new user, after each success registration a profile associated to registered user get created and an account activation link got sent to the registrated email.

* Methods sepported: POST. ON success HTTP_200_OK, ON failure HTTP_400_BAD_REQUEST returned.

* Test:
```bash
curl -X POST -H 'Content-Type: application/json' -d '{"email": "test@example.me","username":"testUser", "password": "string123", "password2": "mp12365400"}' http://0.0.0.0:8000/api/register/
```

- `Profile`: The *profile/* is the endpoint responsible of list the user's profile info, update and delete profile.

* Methods options: GET, PUT, DELETE

* Test:
```bash
curl -X GET http://0.0.0.0:8000/api/profile/1/
```

- `Profiles`: *profiles/* list all profiles.
```bash
# 1- login with active account and save cookies in a file
curl -X POST http://0.0.0.0:8000/api/auth/login/ -H 'Content-Type: application/json' -d '{"email":"test@example.me", "password":"string123"}' -c cookies.txt
# 2- logout using those cookies
curl -X GET http://0.0.0.0:8000/api/profiles/ -b cookies.txt
```

- `login/`: this endpoint responsible of user login, if the account is activated vie the activation link we sent throught registrationt
the user will be able to login successfuly, we make securety in considaration so we adopt JWT as our default authentication mechanism and in order to avoid as much as posible XSS attacks on our website we stored the JWT token as a HttpOnly cookie.

- we add a custom rest_framework authentication_class cuz the default one does not able the get token from cookies.
* Methods options: POST, ON success HTTP_201_CREATED, ON failure HTTP_400_BAD_REQUEST | HTTP_404_NOT_FOUND returned.
* TEST:

```bash
curl -X POST -H 'Content-Type: application/json' -d '{"email": "test@example.me", "password": "string123"}' http://0.0.0.0:8000/api/auth/login/
```

- `logout`: This one just unset JWT tokens from cookie.

* Methods options: POST, ON success HTTP_205_RESET_CONTENT, ON failure HTTP_400_BAD_REQUEST | HTTP_401_UNAUTHORIZED.

- Test:
```bash
# 1- login with active account and save cookies in a file
curl -X POST http://0.0.0.0:8000/api/auth/login/ -H 'Content-Type: application/json' -d '{"email":"test@example.me", "password":"string123"}' -c cookies.txt
# 2- logout using those cookies
curl -X POST http://0.0.0.0:8000/api/auth/logout/ -H 'Content-Type: application/json' -b cookies.txt
```

- `reset password`: The goal of this endpoint is to accepting the request of reseting the password and send a reset token to the request email if and only if the email is linked with an active account.

* Methods options: POST, ON success HTTP_200_OK, ON failure HTTP_404_NOT_FOUND.

* Test:
```bash
curl -X POST http://0.0.0.0:8000/api/auth/reset_password/ -H 'Content-Type: application/json' -d '{"email":"test@example.me"}'
```

- `Reset Password Confirmation` : *reset_password_confirm/* get email newpassword and token from previous step validate them then reset newpassword.

* Methods options: POST, ON success HTTP_201_CREATED, ON failure HTTP_400_BAD_REQUEST

* Test

```bash
curl -X POST http://0.0.0.0:8000/api/auth/reset_password_confirm/ \
-H 'Content-Type: application/json' \
-d '{"email":"test@example.me, "token": "tokenexample", "password":"newpassword"}'
```

- `Refresh JWT tokens`: Responsible of verifying tokens the if and only if tokens pass verification mechanism new tokens generated for user. 