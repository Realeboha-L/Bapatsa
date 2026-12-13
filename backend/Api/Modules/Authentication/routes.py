import re

from flask import Blueprint, request, jsonify
from flask_jwt_extended import (
    create_access_token,
    get_jwt_identity,
    jwt_required,
)
from email_validator import validate_email, EmailNotValidError

from backend.Api.extensions import db
from backend.Api.Models import Account

from backend.Api.Modules.Authentication.service import (
    register_account,
    authenticate_account,
    get_public_account,
    AccountAlreadyExists,
)


auth_bp = Blueprint("authentication", __name__)


def normalize_phone(phone):
    """
    Remove common formatting characters from a phone number.
    """

    phone = re.sub(r"[\s()-]", "", phone)

    if not re.fullmatch(r"\+?[0-9]{7,19}", phone):
        raise ValueError("Enter a valid phone number.")

    return phone


def normalize_email(email):
    """
    Validate and normalize an email address.
    """

    try:
        result = validate_email(
            email,
            check_deliverability=False,
        )

        return result.normalized.lower()

    except EmailNotValidError as error:
        raise ValueError("Enter a valid email address.") from error


@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "message": "A valid JSON request body is required."
        }), 400

    full_name = data.get("full_name")
    email = data.get("email")
    phone = data.get("phone")
    password = data.get("password")

    if not isinstance(full_name, str):
        return jsonify({"message": "Full name is required."}), 400

    full_name = full_name.strip()

    if not full_name or len(full_name) > 150:
        return jsonify({
            "message": "Full name must contain between 1 and 150 characters."
        }), 400

    if email is not None and not isinstance(email, str):
        return jsonify({"message": "Email must be a string."}), 400

    if phone is not None and not isinstance(phone, str):
        return jsonify({"message": "Phone must be a string."}), 400

    if not isinstance(password, str):
        return jsonify({"message": "Password is required."}), 400

    if len(password) < 12:
        return jsonify({
            "message": "Password must contain at least 12 characters."
        }), 400

    if len(password) > 1024:
        return jsonify({"message": "Password is too long."}), 400

    email = email.strip() if email else None
    phone = phone.strip() if phone else None

    if not email and not phone:
        return jsonify({
            "message": "Provide at least an email address or phone number."
        }), 400

    try:
        if email:
            email = normalize_email(email)

            if len(email) > 254:
                raise ValueError("Email address is too long.")

        if phone:
            phone = normalize_phone(phone)

    except ValueError as error:
        return jsonify({"message": str(error)}), 400

    # Check for existing email or phone.
    if email:
        existing_email = db.session.scalar(
            db.select(Account).where(
                db.func.lower(Account.email) == email
            )
        )

        if existing_email:
            return jsonify({
                "message": "An account with this email already exists."
            }), 409

    if phone:
        existing_phone = db.session.scalar(
            db.select(Account).where(Account.phone == phone)
        )

        if existing_phone:
            return jsonify({
                "message": "An account with this phone number already exists."
            }), 409

    try:
        account = register_account(
            full_name=full_name,
            email=email,
            phone=phone,
            password=password,
        )

    except AccountAlreadyExists:
        return jsonify({
            "message": "An account with these details already exists."
        }), 409

    return jsonify({
        "message": "Account registered successfully.",
        "account": get_public_account(account),
    }), 201


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "message": "A valid JSON request body is required."
        }), 400

    identifier = data.get("identifier")
    password = data.get("password")

    if not isinstance(identifier, str) or not identifier.strip():
        return jsonify({
            "message": "Email address or phone number is required."
        }), 400

    if not isinstance(password, str) or not password:
        return jsonify({"message": "Password is required."}), 400

    identifier = identifier.strip()

    try:
        if "@" in identifier:
            identifier = normalize_email(identifier)
        else:
            identifier = normalize_phone(identifier)

    except ValueError as error:
        return jsonify({"message": str(error)}), 400

    account = authenticate_account(identifier, password)

    if account is None:
        return jsonify({
            "message": "Invalid credentials or account unavailable."
        }), 401

    access_token = create_access_token(
        identity=str(account.account_id)
    )

    return jsonify({
        "message": "Login successful.",
        "access_token": access_token,
        "token_type": "Bearer",
        "account": get_public_account(account),
    }), 200


@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def current_account():
    identity = get_jwt_identity()

    try:
        account_id = int(identity)
    except (TypeError, ValueError):
        return jsonify({"message": "Invalid authentication token."}), 401

    account = db.session.get(Account, account_id)

    if account is None:
        return jsonify({"message": "Account not found."}), 404

    if account.account_status in ("suspended", "deactivated"):
        return jsonify({"message": "This account is unavailable."}), 403

    return jsonify({
        "account": get_public_account(account)
    }), 200