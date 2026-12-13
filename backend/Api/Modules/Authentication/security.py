from argon2 import PasswordHasher
from argon2.exceptions import (
    VerifyMismatchError,
    VerificationError,
    InvalidHashError,
)


password_hasher = PasswordHasher(
    time_cost=3,
    memory_cost=65536,
    parallelism=2,
    hash_len=32,
    salt_len=16,
)


def hash_password(password: str) -> str:
    """
    Hash a password using Argon2id.
    """
    return password_hasher.hash(password)


def verify_password(stored_hash: str, password: str) -> bool:
    """
    Verify a password against its stored Argon2id hash.
    """
    try:
        return password_hasher.verify(stored_hash, password)

    except (
        VerifyMismatchError,
        VerificationError,
        InvalidHashError,
    ):
        return False


def password_needs_rehash(stored_hash: str) -> bool:
    """
    Check whether an existing hash needs updating.
    """
    try:
        return password_hasher.check_needs_rehash(stored_hash)

    except (InvalidHashError, VerificationError):
        return True