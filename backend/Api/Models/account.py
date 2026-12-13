from backend.Api.extensions import db
from sqlalchemy import text


class Account(db.Model):

    __tablename__ = "account"

    account_id = db.Column(
        db.BigInteger,
        db.Identity(always=True),
        primary_key=True
    )

    full_name = db.Column(
        db.String(150),
        nullable=False
    )

    email = db.Column(
        db.String(254),
        nullable=True
    )

    phone = db.Column(
        db.String(20),
        nullable=True
    )

    password_hash = db.Column(
        db.String(255),
        nullable=False
    )

    account_status = db.Column(
        db.String(20),
        nullable=False,
        server_default="pending"
    )

    email_verified_at = db.Column(
        db.DateTime(timezone=True),
        nullable=True
    )

    phone_verified_at = db.Column(
        db.DateTime(timezone=True),
        nullable=True
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        server_default=db.func.current_timestamp()
    )

    updated_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        server_default=db.func.current_timestamp()
    )

    __table_args__ = (
        db.CheckConstraint(
            "LENGTH(TRIM(full_name)) > 0",
            name="chk_account_name"
        ),

        db.CheckConstraint(
            "email IS NOT NULL OR phone IS NOT NULL",
            name="chk_account_contact"
        ),

        db.CheckConstraint(
            "account_status IN "
            "('pending', 'active', 'suspended', 'deactivated')",
            name="chk_account_status"
        ),

        db.Index(
            "uq_account_email",
            text("LOWER(email)"),
            unique=True,
            postgresql_where=text("email IS NOT NULL")
        ),

        db.Index(
            "uq_account_phone",
            "phone",
            unique=True,
            postgresql_where=text("phone IS NOT NULL")
        ),
    )

    # Relationships
    listings = db.relationship(
        "Listing",
        back_populates="account",
        passive_deletes="all"
    )

    favorites = db.relationship(
        "ListingFavorite",
        back_populates="account",
        cascade="all, delete-orphan",
        passive_deletes=True
    )

    def __repr__(self):
        return f"<Account {self.account_id}: {self.full_name}>"