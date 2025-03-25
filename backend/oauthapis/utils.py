import base64
import hashlib
import random
import string
from io import BytesIO
from PIL import Image


def pixelate_image(image, pixel_size=10):

    img = Image.open(BytesIO(image))

    width, height = img.size
    img_small = img.resize(
        (width // pixel_size, height // pixel_size), 
        resample=Image.NEAREST
    )

    img_pixelated = img_small.resize((width, height), Image.NEAREST)
    output = BytesIO()
    print("-"*100, img.format, "-"*100, flush=True, sep="\n")
    img_pixelated.save(output, format=img.format)
    pixelated_content = output.getvalue()
    return pixelated_content

def generate_code_verifier() -> str:
    """
    Generates code verifier for PKCE(Proof Key for Code Exchange) flow

    Returns:
        str: generated code_verifier
    """
    characters = string.ascii_uppercase + string.digits
    length = random.randint(48, 128)
    return "".join(random.choice(characters) for _ in range(length))


def generate_code_challenge(code_verifier: str) -> str:
    """
    Hash the given code_verifier using sha256

    Returns:
        str: generated code_challenge
    """
    hashed_code = hashlib.sha256(code_verifier.encode("utf-8")).digest()
    code_challenge = base64.urlsafe_b64encode(hashed_code).decode("utf-8")
    return code_challenge.replace("=", "")
