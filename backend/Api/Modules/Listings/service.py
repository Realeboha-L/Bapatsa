
from datetime import datetime, timezone
from decimal import Decimal

from sqlalchemy import select, func, or_
from sqlalchemy.orm import joinedload, selectinload

from backend.Api.extensions import db
from backend.Api.Models import (
    Account,
    Listing,
    ListingImage,
    Category,
    District,
)


class ListingNotFound(Exception):
    pass


class ListingForbidden(Exception):
    pass


class ListingConflict(Exception):
    pass


def get_account(account_id):
    account = db.session.get(Account, account_id)

    if account is None:
        raise ListingNotFound("Account not found.")

    if account.account_status in ("suspended", "deactivated"):
        raise ListingForbidden("This account is unavailable.")

    return account


def get_listing_query():
    return select(Listing).options(
        joinedload(Listing.category),
        joinedload(Listing.district),
        joinedload(Listing.account),
        selectinload(Listing.images),
    )


def serialize_listing(listing):
    return {
        "listing_id": listing.listing_id,
        "title": listing.title,
        "description": listing.description,
        "price": format(Decimal(listing.price), ".2f"),
        "currency_code": listing.currency_code.strip(),
        "item_condition": listing.item_condition,
        "listing_status": listing.listing_status,
        "location_description": listing.location_description,
        "published_at": (
            listing.published_at.isoformat()
            if listing.published_at else None
        ),
        "expires_at": (
            listing.expires_at.isoformat()
            if listing.expires_at else None
        ),
        "created_at": (
            listing.created_at.isoformat()
            if listing.created_at else None
        ),
        "updated_at": (
            listing.updated_at.isoformat()
            if listing.updated_at else None
        ),
        "category": {
            "category_id": listing.category.category_id,
            "category_name": listing.category.category_name,
            "slug": listing.category.slug,
        },
        "district": {
            "district_id": listing.district.district_id,
            "district_name": listing.district.district_name,
        },
        "seller": {
            "account_id": listing.account.account_id,
            "full_name": listing.account.full_name,
        },
        "images": [
            {
                "image_id": image.image_id,
                "image_url": image.image_url,
                "alt_text": image.alt_text,
                "display_order": image.display_order,
                "is_primary": image.is_primary,
            }
            for image in sorted(
                listing.images,
                key=lambda item: item.display_order
            )
        ],
    }


def create_listing(account_id, data):
    account = get_account(account_id)

    category = db.session.get(Category, data["category_id"])
    if category is None or not category.is_active:
        raise ValueError("The selected category is unavailable.")

    district = db.session.get(District, data["district_id"])
    if district is None:
        raise ValueError("The selected district does not exist.")

    listing = Listing(
        account_id=account.account_id,
        category_id=category.category_id,
        district_id=district.district_id,
        title=data["title"],
        description=data["description"],
        price=data["price"],
        currency_code=data["currency_code"],
        item_condition=data["item_condition"],
        location_description=data["location_description"],
        listing_status="draft",
    )

    db.session.add(listing)
    db.session.commit()

    return db.session.scalar(
        get_listing_query().where(
            Listing.listing_id == listing.listing_id
        )
    )


def browse_listings(
    page=1,
    per_page=20,
    search=None,
    category_id=None,
    district_id=None,
    min_price=None,
    max_price=None,
    sort="newest",
):
    now = datetime.now(timezone.utc)

    conditions = [
        Listing.listing_status == "active",
        Listing.published_at.is_not(None),
        or_(
            Listing.expires_at.is_(None),
            Listing.expires_at > now,
        ),
    ]

    if search:
        pattern = f"%{search}%"
        conditions.append(
            or_(
                Listing.title.ilike(pattern),
                Listing.description.ilike(pattern),
            )
        )

    if category_id is not None:
        conditions.append(Listing.category_id == category_id)

    if district_id is not None:
        conditions.append(Listing.district_id == district_id)

    if min_price is not None:
        conditions.append(Listing.price >= min_price)

    if max_price is not None:
        conditions.append(Listing.price <= max_price)

    count_statement = (
        select(func.count())
        .select_from(Listing)
        .where(*conditions)
    )

    total = db.session.scalar(count_statement) or 0

    statement = get_listing_query().where(*conditions)

    if sort == "price_low":
        statement = statement.order_by(
            Listing.price.asc(),
            Listing.created_at.desc(),
        )
    elif sort == "price_high":
        statement = statement.order_by(
            Listing.price.desc(),
            Listing.created_at.desc(),
        )
    else:
        statement = statement.order_by(
            Listing.created_at.desc(),
            Listing.listing_id.desc(),
        )

    listings = db.session.scalars(
        statement
        .limit(per_page)
        .offset((page - 1) * per_page)
    ).unique().all()

    return {
        "listings": [serialize_listing(item) for item in listings],
        "pagination": {
            "page": page,
            "per_page": per_page,
            "total": total,
            "pages": (total + per_page - 1) // per_page,
            "has_next": page * per_page < total,
            "has_previous": page > 1,
        },
    }


def get_public_listing(listing_id):
    now = datetime.now(timezone.utc)

    statement = (
        get_listing_query()
        .where(
            Listing.listing_id == listing_id,
            Listing.listing_status == "active",
            Listing.published_at.is_not(None),
            or_(
                Listing.expires_at.is_(None),
                Listing.expires_at > now,
            ),
        )
    )

    listing = db.session.scalar(statement)

    if listing is None:
        raise ListingNotFound("Listing not found.")

    return listing


def get_owner_listings(
    account_id,
    page=1,
    per_page=20,
    status=None,
):
    account = get_account(account_id)

    conditions = [Listing.account_id == account.account_id]

    if status:
        conditions.append(Listing.listing_status == status)

    total = db.session.scalar(
        select(func.count())
        .select_from(Listing)
        .where(*conditions)
    ) or 0

    statement = (
        get_listing_query()
        .where(*conditions)
        .order_by(
            Listing.created_at.desc(),
            Listing.listing_id.desc(),
        )
        .limit(per_page)
        .offset((page - 1) * per_page)
    )

    listings = db.session.scalars(statement).unique().all()

    return {
        "listings": [serialize_listing(item) for item in listings],
        "pagination": {
            "page": page,
            "per_page": per_page,
            "total": total,
            "pages": (total + per_page - 1) // per_page,
            "has_next": page * per_page < total,
            "has_previous": page > 1,
        },
    }


def get_owned_listing(account_id, listing_id):
    get_account(account_id)

    listing = db.session.scalar(
        get_listing_query().where(
            Listing.listing_id == listing_id
        )
    )

    if listing is None:
        raise ListingNotFound("Listing not found.")

    if listing.account_id != account_id:
        raise ListingForbidden(
            "You are not allowed to manage this listing."
        )

    return listing


def update_listing(account_id, listing_id, data):
    listing = get_owned_listing(account_id, listing_id)

    if listing.listing_status in ("sold", "archived"):
        raise ListingConflict(
            "Sold or archived listings cannot be edited."
        )

    if "category_id" in data:
        category = db.session.get(Category, data["category_id"])

        if category is None or not category.is_active:
            raise ValueError("The selected category is unavailable.")

        listing.category_id = category.category_id

    if "district_id" in data:
        district = db.session.get(District, data["district_id"])

        if district is None:
            raise ValueError("The selected district does not exist.")

        listing.district_id = district.district_id

    editable_fields = (
        "title",
        "description",
        "price",
        "currency_code",
        "item_condition",
        "location_description",
    )

    for field in editable_fields:
        if field in data:
            setattr(listing, field, data[field])

    listing.updated_at = datetime.now(timezone.utc)

    db.session.commit()

    return db.session.scalar(
        get_listing_query().where(
            Listing.listing_id == listing_id
        )
    )


def publish_listing(account_id, listing_id):
    listing = get_owned_listing(account_id, listing_id)

    if listing.listing_status != "draft":
        raise ListingConflict(
            "Only draft listings can be published."
        )

    listing.listing_status = "active"
    listing.published_at = datetime.now(timezone.utc)
    listing.updated_at = datetime.now(timezone.utc)

    db.session.commit()

    return db.session.scalar(
        get_listing_query().where(
            Listing.listing_id == listing_id
        )
    )


def archive_listing(account_id, listing_id):
    listing = get_owned_listing(account_id, listing_id)

    if listing.listing_status == "archived":
        raise ListingConflict("This listing is already archived.")

    listing.listing_status = "archived"
    listing.updated_at = datetime.now(timezone.utc)

    db.session.commit()

    return listing
