
import re
from decimal import Decimal, InvalidOperation

from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity

from backend.Api.Modules.Listings.service import (
    create_listing,
    browse_listings,
    get_public_listing,
    get_owner_listings,
    update_listing,
    publish_listing,
    archive_listing,
    serialize_listing,
    ListingNotFound,
    ListingForbidden,
    ListingConflict,
)


listings_bp = Blueprint("listings", __name__)

CONDITIONS = {"new", "like_new", "used", "refurbished"}
STATUSES = {"draft", "active", "sold", "archived"}
CURRENCY_PATTERN = re.compile(r"^[A-Z]{3}$")

MAX_PRICE = Decimal("9999999999.99")


def current_account_id():
    try:
        return int(get_jwt_identity())
    except (TypeError, ValueError):
        raise ValueError("Invalid authentication token.")


def positive_integer(value, field_name):
    try:
        if isinstance(value, bool):
            raise ValueError

        result = int(value)

        if str(result) != str(value).strip() or result <= 0:
            raise ValueError

        return result

    except (TypeError, ValueError, AttributeError):
        raise ValueError(
            f"{field_name} must be a positive integer."
        )


def parse_price(value, field_name="price"):
    if isinstance(value, bool) or value is None:
        raise ValueError(f"{field_name} must be a valid number.")

    try:
        price = Decimal(str(value))
    except (InvalidOperation, ValueError, TypeError):
        raise ValueError(f"{field_name} must be a valid number.")

    if not price.is_finite():
        raise ValueError(f"{field_name} must be a finite number.")

    if price < 0 or price > MAX_PRICE:
        raise ValueError(
            f"{field_name} must be between 0 and {MAX_PRICE}."
        )

    if price != price.quantize(Decimal("0.01")):
        raise ValueError(
            f"{field_name} cannot have more than 2 decimal places."
        )

    return price


def validate_listing_data(data, creating=False):
    if not isinstance(data, dict):
        raise ValueError("A valid JSON request body is required.")

    allowed_fields = {
        "title",
        "description",
        "price",
        "currency_code",
        "item_condition",
        "category_id",
        "district_id",
        "location_description",
    }

    unknown_fields = set(data.keys()) - allowed_fields

    if unknown_fields:
        raise ValueError(
            "Unsupported field(s): "
            + ", ".join(sorted(unknown_fields))
        )

    if creating:
        required_fields = {
            "title",
            "description",
            "price",
            "category_id",
            "district_id",
        }

        missing_fields = required_fields - set(data.keys())

        if missing_fields:
            raise ValueError(
                "Missing required field(s): "
                + ", ".join(sorted(missing_fields))
            )

    validated = {}

    if "title" in data:
        title = data["title"]

        if not isinstance(title, str):
            raise ValueError("Title must be a string.")

        title = title.strip()

        if not title or len(title) > 180:
            raise ValueError(
                "Title must contain between 1 and 180 characters."
            )

        validated["title"] = title

    if "description" in data:
        description = data["description"]

        if not isinstance(description, str):
            raise ValueError("Description must be a string.")

        description = description.strip()

        if not description or len(description) > 10000:
            raise ValueError(
                "Description must contain between 1 and 10000 characters."
            )

        validated["description"] = description

    if "price" in data:
        validated["price"] = parse_price(data["price"])

    if "category_id" in data:
        validated["category_id"] = positive_integer(
            data["category_id"],
            "category_id",
        )

    if "district_id" in data:
        validated["district_id"] = positive_integer(
            data["district_id"],
            "district_id",
        )

    if "currency_code" in data:
        currency = data["currency_code"]

        if not isinstance(currency, str):
            raise ValueError("Currency code must be a string.")

        currency = currency.strip().upper()

        if not CURRENCY_PATTERN.fullmatch(currency):
            raise ValueError(
                "Currency code must contain exactly 3 letters."
            )

        validated["currency_code"] = currency

    elif creating:
        validated["currency_code"] = "LSL"

    if "item_condition" in data:
        condition = data["item_condition"]

        if condition is not None:
            if not isinstance(condition, str):
                raise ValueError("Item condition must be a string.")

            condition = condition.strip().lower()

            if condition not in CONDITIONS:
                raise ValueError(
                    "Item condition must be new, like_new, used, "
                    "refurbished or null."
                )

        validated["item_condition"] = condition

    if "location_description" in data:
        location = data["location_description"]

        if location is not None:
            if not isinstance(location, str):
                raise ValueError(
                    "Location description must be a string or null."
                )

            location = location.strip()

            if len(location) > 255:
                raise ValueError(
                    "Location description cannot exceed 255 characters."
                )

            location = location or None

        validated["location_description"] = location

    return validated


def parse_pagination():
    page = positive_integer(
        request.args.get("page", "1"),
        "page",
    )

    per_page = positive_integer(
        request.args.get("per_page", "20"),
        "per_page",
    )

    if per_page > 50:
        raise ValueError("per_page cannot exceed 50.")

    return page, per_page


def parse_optional_filter_id(name):
    value = request.args.get(name)

    if value is None:
        return None

    return positive_integer(value, name)


def parse_optional_price(name):
    value = request.args.get(name)

    if value is None:
        return None

    return parse_price(value, name)


@listings_bp.get("")
def browse():
    """
    Browse active and published listings.

    Query parameters:
    page, per_page, q, category_id, district_id,
    min_price, max_price, sort.
    """

    try:
        page, per_page = parse_pagination()

        search = request.args.get("q", "").strip()

        if len(search) > 100:
            raise ValueError("Search query cannot exceed 100 characters.")

        category_id = parse_optional_filter_id("category_id")
        district_id = parse_optional_filter_id("district_id")
        min_price = parse_optional_price("min_price")
        max_price = parse_optional_price("max_price")

        if (
            min_price is not None
            and max_price is not None
            and min_price > max_price
        ):
            raise ValueError(
                "min_price cannot be greater than max_price."
            )

        sort = request.args.get("sort", "newest")

        if sort not in {"newest", "price_low", "price_high"}:
            raise ValueError(
                "sort must be newest, price_low or price_high."
            )

        result = browse_listings(
            page=page,
            per_page=per_page,
            search=search or None,
            category_id=category_id,
            district_id=district_id,
            min_price=min_price,
            max_price=max_price,
            sort=sort,
        )

        return jsonify(result), 200

    except ValueError as error:
        return jsonify({"message": str(error)}), 400


@listings_bp.get("/my")
@jwt_required()
def my_listings():
    """Return listings belonging to the authenticated account."""

    try:
        account_id = current_account_id()
        page, per_page = parse_pagination()

        status = request.args.get("status")

        if status is not None and status not in STATUSES:
            raise ValueError(
                "status must be draft, active, sold or archived."
            )

        result = get_owner_listings(
            account_id=account_id,
            page=page,
            per_page=per_page,
            status=status,
        )

        return jsonify(result), 200

    except ValueError as error:
        return jsonify({"message": str(error)}), 400

    except ListingNotFound as error:
        return jsonify({"message": str(error)}), 404

    except ListingForbidden as error:
        return jsonify({"message": str(error)}), 403


@listings_bp.get("/<int:listing_id>")
def listing_detail(listing_id):
    """Return a single publicly visible listing."""

    try:
        listing = get_public_listing(listing_id)

        return jsonify({
            "listing": serialize_listing(listing)
        }), 200

    except ListingNotFound as error:
        return jsonify({"message": str(error)}), 404


@listings_bp.post("")
@jwt_required()
def create():
    """Create a draft listing for the authenticated account."""

    try:
        account_id = current_account_id()

        data = validate_listing_data(
            request.get_json(silent=True),
            creating=True,
        )

        listing = create_listing(account_id, data)

        return jsonify({
            "message": "Listing draft created successfully.",
            "listing": serialize_listing(listing),
        }), 201

    except ValueError as error:
        return jsonify({"message": str(error)}), 400

    except ListingNotFound as error:
        return jsonify({"message": str(error)}), 404

    except ListingForbidden as error:
        return jsonify({"message": str(error)}), 403


@listings_bp.patch("/<int:listing_id>")
@jwt_required()
def edit(listing_id):
    """Update a listing owned by the authenticated account."""

    try:
        account_id = current_account_id()

        data = validate_listing_data(
            request.get_json(silent=True),
            creating=False,
        )

        if not data:
            raise ValueError(
                "Provide at least one field to update."
            )

        listing = update_listing(
            account_id,
            listing_id,
            data,
        )

        return jsonify({
            "message": "Listing updated successfully.",
            "listing": serialize_listing(listing),
        }), 200

    except ValueError as error:
        return jsonify({"message": str(error)}), 400

    except ListingNotFound as error:
        return jsonify({"message": str(error)}), 404

    except ListingForbidden as error:
        return jsonify({"message": str(error)}), 403

    except ListingConflict as error:
        return jsonify({"message": str(error)}), 409


@listings_bp.post("/<int:listing_id>/publish")
@jwt_required()
def publish(listing_id):
    """Publish a draft listing."""

    try:
        account_id = current_account_id()

        listing = publish_listing(
            account_id,
            listing_id,
        )

        return jsonify({
            "message": "Listing published successfully.",
            "listing": serialize_listing(listing),
        }), 200

    except ListingNotFound as error:
        return jsonify({"message": str(error)}), 404

    except ListingForbidden as error:
        return jsonify({"message": str(error)}), 403

    except ListingConflict as error:
        return jsonify({"message": str(error)}), 409


@listings_bp.delete("/<int:listing_id>")
@jwt_required()
def archive(listing_id):
    """Archive a listing without deleting its database record."""

    try:
        account_id = current_account_id()

        listing = archive_listing(
            account_id,
            listing_id,
        )

        return jsonify({
            "message": "Listing archived successfully.",
            "listing_id": listing.listing_id,
            "listing_status": listing.listing_status,
        }), 200

    except ListingNotFound as error:
        return jsonify({"message": str(error)}), 404

    except ListingForbidden as error:
        return jsonify({"message": str(error)}), 403

    except ListingConflict as error:
        return jsonify({"message": str(error)}), 409
