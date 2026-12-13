from backend.Api.extensions import db


class ListingImage(db.Model):

    __tablename__ = "listing_image"

    image_id = db.Column(
        db.BigInteger,
        db.Identity(always=True),
        primary_key=True
    )

    listing_id = db.Column(
        db.BigInteger,
        db.ForeignKey(
            "listing.listing_id",
            name="fk_listing_image_listing",
            ondelete="CASCADE"
        ),
        nullable=False
    )

    image_url = db.Column(
        db.Text,
        nullable=False
    )

    alt_text = db.Column(
        db.String(255),
        nullable=True
    )

    display_order = db.Column(
        db.SmallInteger,
        nullable=False,
        server_default="1"
    )

    is_primary = db.Column(
        db.Boolean,
        nullable=False,
        server_default=db.false()
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        server_default=db.func.current_timestamp()
    )

    __table_args__ = (

        db.CheckConstraint(
            "LENGTH(TRIM(image_url)) > 0",
            name="chk_listing_image_url"
        ),

        db.CheckConstraint(
            "display_order > 0",
            name="chk_listing_image_order"
        ),

        db.UniqueConstraint(
            "listing_id",
            "display_order",
            name="uq_listing_image_order"
        ),

        db.Index(
            "uq_listing_primary_image",
            "listing_id",
            unique=True,
            postgresql_where=db.text("is_primary = TRUE")
        ),

        db.Index(
            "idx_listing_image_listing",
            "listing_id"
        ),
    )

    listing = db.relationship(
        "Listing",
        back_populates="images"
    )

    def __repr__(self):
        return f"<ListingImage {self.image_id}>"