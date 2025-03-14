import base64
import io

import bcrypt
import pyotp
import qrcode
from django.db.models import Q
from profiles.models import User
from rest_framework import status

from .models import TwoFaBase


def check_2fa_stat(user_username):
    """
    Check if the user has 2FA enabled or not
    """
    try:
        tfa_obj = TwoFaBase.objects.filter(Q(user__username=user_username)).select_related("user")
    except Exception:
        tfa_obj = None
        raise
    return tfa_obj


def check_user(user_username):
    """
    Check if the user exists if not return None
    """
    try:
        user = User.objects.get(username=user_username)
        return user
    except (User.DoesNotExist, Exception):
        return None


def generate_qrcode(secret: str, email: str) -> str:
    """
    Generates QR code using the secret key and returns it as a base64 encoded string
    """
    totp = pyotp.TOTP(secret)
    uri = totp.provisioning_uri(name="PingPong:" + email, issuer_name="PingPong")
    qr = qrcode.QRCode(version=1, box_size=4, border=5)
    qr.add_data(uri)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")
    buffer = io.BytesIO()
    img.save(buffer)
    buffer.seek(0)
    img_str = base64.b64encode(buffer.getvalue()).decode()
    return img_str


def generate_codes(key: str) -> dict:
    """
    Generates backup codes using HMAC-based One-time Password algorithm (HOTP)
    """
    backup_codes = {}
    hotp = pyotp.HOTP(key)
    for x in range(1, 7):
        backup_codes[x] = hotp.at(x)
    return backup_codes


def hash_backup_codes(codes: dict) -> dict:
    """
    Hashs the backup code in order to store them
    """
    hashed_codes = {}
    salt = bcrypt.gensalt()
    for x in range(1, 7):
        to_hash = codes[x]
        bytes = to_hash.encode("utf-8")
        hashed_codes[x] = bcrypt.hashpw(bytes, salt).decode()
    return hashed_codes


def hotp_check(code: str, twoFaObj: TwoFaBase) -> bool:
    """
    Check and validate HMAC-based one-time password
    """
    if not code:
        return False
    code = code.encode("utf-8")
    backup_codes = twoFaObj.first().backup_tokens
    flag = False
    for x in backup_codes.keys():
        if bcrypt.checkpw(code, backup_codes[x].encode("utf-8")):
            del backup_codes[x]
            flag = True
            break
    if flag:
        twoFaObj.update(backup_tokens=backup_codes)
    return flag


def totp_check(code: str, tfa_key: str) -> bool:
    """
    check and validate Time-based one-time password
    """
    if not code:
        return False
    totp = pyotp.TOTP(tfa_key)
    return totp.verify(code)

def set_2fa_status(response, state):
    """
    Set the 2FA status for the user
    """
    response.set_cookie(
        key="kookia",
        value=str(state),
        secure=False,
        httponly=False,
        samesite="lax",
    )
    if state:
        response.data = {"message": "valid"}
    else:
        response.data = {"message": "invalid"}
    response.status_code = status.HTTP_200_OK
    return response