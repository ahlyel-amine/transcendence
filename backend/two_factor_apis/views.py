import pyotp
from django.core.exceptions import ObjectDoesNotExist
from django.db.models import Q
from drf_yasg import openapi
from drf_yasg.utils import swagger_auto_schema
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.contrib.auth.models import AnonymousUser
from rest_framework.permissions import AllowAny 
from custom_auth.utils import GenerateToken, set_cookie__
from profiles.models import User
from .models import TwoFaBase
from .utils import (
    check_2fa_stat,
    check_user,
    generate_codes,
    generate_qrcode,
    hash_backup_codes,
    hotp_check,
    totp_check,
    set_2fa_status
)

@swagger_auto_schema(
    method="get",
    manual_parameters=[
        openapi.Parameter(
            name="user",
            in_=openapi.IN_QUERY,
            type=openapi.TYPE_STRING,
            description="User's name need to be checked",
            required=True,
        ),
    ],
    operation_description="Checks user's 2FA stat whether is enabled or disabled",
    responses={
        200: openapi.Response(
            description="state: true(enabled)|false(disabled)",
            examples={"application/json": {"2FA": True}},
        )
    },
)
@api_view(["GET"])
def twofa_stat(request):
    if isinstance(request.user, AnonymousUser):
        return Response(
            {"Error": "User is not authenticated"},
            status=status.HTTP_401_UNAUTHORIZED
        )
    try:
        user_name = request.user.username
        tfa_obj = TwoFaBase.objects.filter(
            Q(user__username__icontains=user_name)
        ).select_related("user")
    except (ObjectDoesNotExist, Exception):
        tfa_obj = None
    if not tfa_obj:
        return Response({"2FA stat": False}, status=status.HTTP_200_OK)
    return Response({"2FA stat": True}, status=status.HTTP_200_OK)


@swagger_auto_schema(
    method="get",
    operation_description="Responsible for generating QR code",
    responses={
        200: openapi.Response(
            description="Encoded QR code as string",
            examples={"application/json": {"qrcode": "string", "secret": "string"}},
        )
    },
)
@api_view(["GET"])
def twofa_setup(request):
    user = request.user

    if isinstance(user, AnonymousUser):
        return Response(
            {"Error": "User is not authenticated"},
            status=status.HTTP_401_UNAUTHORIZED
        )
    twofa_obj = check_2fa_stat(user.username)
    if user and not twofa_obj:
        secret = pyotp.random_base32()
        img_str = generate_qrcode(secret, user.email)
        twofa_obj = TwoFaBase(user=user, key=secret)
        twofa_obj.save()
        return Response(
            {"qr_code": img_str},
            status=status.HTTP_200_OK
        )
    elif user and twofa_obj:
        return Response(
            {"qr_code": generate_qrcode(twofa_obj.first().key, user.email)},
            status=status.HTTP_200_OK
        )
    else:
        return Response(
            {"Error": "Failed to setup 2FA service"}, status=status.HTTP_400_BAD_REQUEST
)


@swagger_auto_schema(
    method="get",
    operation_description="2FA backup's codes generator",
    responses={
        200: openapi.Response(
            description="Generates backup codes if there is none",
            examples={"application/json": {"digit": "string", "digit": "string"}},
        )
    },
)
@api_view(["GET"])
def backup_codes_view(request):

    user = request.user
    if isinstance(user, AnonymousUser):
        return Response(
            {"Error": "User is not authenticated"},
            status=status.HTTP_401_UNAUTHORIZED
        )

    twofa_obj = check_2fa_stat(user.username)
    if user and twofa_obj.first():
        backup_codes = twofa_obj.first().backup_tokens
        if bool(backup_codes):
            return Response({"backup_codes": backup_codes}, status=status.HTTP_200_OK)
        backup_codes = generate_codes(twofa_obj.first().key)
        backup_codes_hsh = hash_backup_codes(backup_codes)
        twofa_obj.update(backup_tokens=backup_codes_hsh)
        return Response({"backup_codes": backup_codes}, status=status.HTTP_200_OK)
    return Response({"backup_codes": "No backup codes found"}, status=status.HTTP_200_OK)


@swagger_auto_schema(
    method="delete",
    operation_description="disable 2FA",
    manual_parameters=[
        openapi.Parameter(
            name="user",
            in_=openapi.IN_QUERY,
            type=openapi.TYPE_STRING,
            description="User's id need 2FA service to be disable for",
            required=True,
        ),
    ],
    responses={
        200: openapi.Response(
            description="delete 2FA entrey for the user",
            examples={
                "application/json": {
                    "2FA": "Disabled",
                }
            },
        )
    },
)
@api_view(["DELETE"])
def twofa_disable(request):
    user = request.user
    if isinstance(user, AnonymousUser):
        return Response(
            {"Error": "User is not authenticated"},
            status=status.HTTP_401_UNAUTHORIZED
        )
    twofa_obj = check_2fa_stat(user.username)
    if user and twofa_obj:
        twofa_obj.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    return Response(status=status.HTTP_404_NOT_FOUND)


@swagger_auto_schema(
    method="post",
    operation_description="Responsible for one time password verifications",
    request_body=openapi.Schema(
        type=openapi.TYPE_OBJECT,
        required=["code", "user"],
        properties={
            "username": openapi.Schema(type=openapi.TYPE_STRING, description="User's username"),
            "code": openapi.Schema(
                type=openapi.TYPE_STRING,
                format=openapi.FORMAT_PASSWORD,
                description="One time password",
            ),
        },
    ),
    responses={
        202: openapi.Response(
            description="Verifiy the given code whether valid or not",
            examples={
                "application/json": {
                    "msg": "valid",
                }
            },
        )
    },
)


@api_view(["POST"])
@permission_classes([AllowAny,])
def twofa_verify(request):
    try :
        username = request.data.get("username")
        user = User.objects.get(username=username)
    except User.DoesNotExist:
        return Response(
            {"Error": "User is not authenticated"},
            status=status.HTTP_401_UNAUTHORIZED
        )

    twofa_obj = check_2fa_stat(user.username)
    if user and twofa_obj:
        hotp_verify = hotp_check(request.data.get("code"), twofa_obj)
        totp_verify = totp_check(request.data.get("code"), twofa_obj.first().key)
        response = Response()
        if hotp_verify or totp_verify:
            response = set_2fa_status(response, True)
            if response.data.get("message") == "valid":
                token = GenerateToken(user)
                response = set_cookie__(token, request)
                response.data = {
                    "message": "Login successfully",
                    "status_code": status.HTTP_201_CREATED,
                }
        else:
            response = set_2fa_status(response, False)
        return response

    return Response({"error": "failed to validate"}, status=status.HTTP_404_NOT_FOUND)


