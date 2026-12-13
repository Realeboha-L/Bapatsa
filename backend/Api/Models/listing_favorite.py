
from backend.Api.extensions import db


class ListingFavorite(db.Model):

    __tablename__ = "listing_favorite"

    account_id = db.Column(
        db.BigInteger,
        db.ForeignKey(
            "account.account_id",
            name="fk_listing_favorite_account",
            ondelete="CASCADE"
        ),
        nullable=False
    )

    listing_id = db.Column(
        db.BigInteger,
        db.ForeignKey(
            "listing.listing_id",
            name="fk_listing_favorite_listing",
            ondelete="CASCADE"
        ),
        nullable=False
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        server_default=db.func.current_timestamp()
    )

    __table_args__ = (
        db.PrimaryKeyConstraint(
            "account_id",
            "listing_id",
            name="pk_listing_favorite"
        ),
    )

    account = db.relationship(
        "Account",
        back_populates="favorites"
    )

    listing = db.relationship(
        "Listing",
        back_populates="favorites"
    )

    def __repr__(self):
        return (
            f"<ListingFavorite "
            f"account={self.account_id}, "
            f"listing={self.listing_id}>"
        )
