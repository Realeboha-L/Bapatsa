from backend.Api.extensions import db


class Listing(db.Model):

    __tablename__ = "listing"

    listing_id = db.Column(
        db.BigInteger,
        db.Identity(always=True),
        primary_key=True
    )

    account_id = db.Column(
        db.BigInteger,
        db.ForeignKey(
            "account.account_id",
            name="fk_listing_account",
            ondelete="RESTRICT"
        ),
        nullable=False
    )

    category_id = db.Column(
        db.BigInteger,
        db.ForeignKey(
            "category.category_id",
            name="fk_listing_category",
            ondelete="RESTRICT"
        ),
        nullable=False
    )

    district_id = db.Column(
        db.SmallInteger,
        db.ForeignKey(
            "district.district_id",
            name="fk_listing_district",
            ondelete="RESTRICT"
        ),
        nullable=False
    )

    title = db.Column(
        db.String(180),
        nullable=False
    )

    description = db.Column(
        db.Text,
        nullable=False
    )

    price = db.Column(
        db.Numeric(12, 2),
        nullable=False
    )

    currency_code = db.Column(
        db.CHAR(3),
        nullable=False,
        server_default="LSL"
    )

    item_condition = db.Column(
        db.String(20),
        nullable=True
    )

    listing_status = db.Column(
        db.String(20),
        nullable=False,
        server_default="draft"
    )

    location_description = db.Column(
        db.String(255),
        nullable=True
    )

    published_at = db.Column(
        db.DateTime(timezone=True),
        nullable=True
    )

    expires_at = db.Column(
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
            "LENGTH(TRIM(title)) > 0",
            name="chk_listing_title"
        ),

        db.CheckConstraint(
            "LENGTH(TRIM(description)) > 0",
            name="chk_listing_description"
        ),

        db.CheckConstraint(
            "price >= 0",
            name="chk_listing_price"
        ),

        db.CheckConstraint(
            "currency_code ~ '^[A-Z]{3}$'",
            name="chk_listing_currency"
        ),

        db.CheckConstraint(
            "item_condition IS NULL OR item_condition IN "
            "('new', 'like_new', 'used', 'refurbished')",
            name="chk_listing_condition"
        ),

        db.CheckConstraint(
            "listing_status IN "
            "('draft', 'active', 'sold', 'archived')",
            name="chk_listing_status"
        ),

        db.CheckConstraint(
            "expires_at IS NULL OR published_at IS NULL "
            "OR expires_at > published_at",
            name="chk_listing_expiry"
        ),

        db.CheckConstraint(
            "listing_status <> 'active' OR published_at IS NOT NULL",
            name="chk_listing_published"
        ),

        db.Index("idx_listing_account", "account_id"),

        db.Index("idx_listing_category", "category_id"),

        db.Index("idx_listing_district", "district_id"),

        db.Index("idx_listing_status", "listing_status"),

        db.Index(
            "idx_listing_created",
            created_at.desc()
        ),

        db.Index(
            "idx_listing_browse",
            "district_id",
            "category_id",
            created_at.desc(),
            postgresql_where=db.text("listing_status = 'active'")
        ),
    )

    # Relationships

    account = db.relationship(
        "Account",
        back_populates="listings"
    )

    category = db.relationship(
        "Category",
        back_populates="listings"
    )

    district = db.relationship(
        "District",
        back_populates="listings"
    )

    images = db.relationship(
        "ListingImage",
        back_populates="listing",
        cascade="all, delete-orphan",
        passive_deletes=True,
        order_by="ListingImage.display_order"
    )

    favorites = db.relationship(
        "ListingFavorite",
        back_populates="listing",
        cascade="all, delete-orphan",
        passive_deletes=True
    )

    def __repr__(self):
        return f"<Listing {self.listing_id}: {self.title}>"