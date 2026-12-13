from sqlalchemy import select, func
from sqlalchemy.exc import IntegrityError

from backend.Api.extensions import db
from backend.Api.Models import Account

from backend.Api.Modules.Authentication.security import (
    hash_password,
    verify_password,
    password_needs_rehash,
)


class AccountAlreadyExists(Exception):
    pass


def find_account_by_identifier(identifier: str):
    """
    Find an account using its email address or phone number.
    """

    if "@" in identifier:
        statement = select(Account).where(
            func.lower(Account.email) == identifier.lower()
        )
    else:
        statement = select(Account).where(
            Account.phone == identifier
        )

    return db.session.scalar(statement)


def register_account(
    full_name: str,
    email: str | None,
    phone: str | None,
    password: str,
):
    """
    Create a new account.
    """

    account = Account(
        full_name=full_name,
        email=email,
        phone=phone,
        password_hash=hash_password(password),
        account_status="pending",
    )

    db.session.add(account)

    try:
        db.session.commit()

    except IntegrityError as error:
        db.session.rollback()
        raise AccountAlreadyExists from error

    return account


def authenticate_account(identifier: str, password: str):
    """
    Authenticate an account using email or phone.
    """

    account = find_account_by_identifier(identifier)

    if account is None:
        return None

    if not verify_password(account.password_hash, password):
        return None

    if account.account_status in ("suspended", "deactivated"):
        return None

    # Upgrade older password hashes when necessary.
    if password_needs_rehash(account.password_hash):
        account.password_hash = hash_password(password)
        db.session.commit()

    return account


def get_public_account(account):
    """
    Return safe account information.
    Never expose the password hash.
    """

    return {
        "account_id": account.account_id,
        "full_name": account.full_name,
        "email": account.email,
        "phone": account.phone,
        "account_status": account.account_status,
        "email_verified": account.email_verified_at is not None,
        "phone_verified": account.phone_verified_at is not None,
        "created_at": account.created_at.isoformat()
        if account.created_at else None,
    }