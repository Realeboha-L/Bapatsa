
from backend.Api.extensions import db


class District(db.Model):

    __tablename__ = "district"

    district_id = db.Column(
        db.SmallInteger,
        db.Identity(always=True),
        primary_key=True
    )

    district_name = db.Column(
        db.String(100),
        nullable=False
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        server_default=db.func.current_timestamp()
    )

    __table_args__ = (
        db.UniqueConstraint(
            "district_name",
            name="uq_district_name"
        ),
    )

    # One district can have many listings.
    listings = db.relationship(
        "Listing",
        back_populates="district",
        passive_deletes="all"
    )

    def __repr__(self):
        return f"<District {self.district_name}>"
