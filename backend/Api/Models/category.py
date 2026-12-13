
from backend.Api.extensions import db


class Category(db.Model):

    __tablename__ = "category"

    category_id = db.Column(
        db.BigInteger,
        db.Identity(always=True),
        primary_key=True
    )

    parent_category_id = db.Column(
        db.BigInteger,
        db.ForeignKey(
            "category.category_id",
            name="fk_category_parent",
            ondelete="RESTRICT"
        ),
        nullable=True
    )

    category_name = db.Column(
        db.String(100),
        nullable=False
    )

    slug = db.Column(
        db.String(120),
        nullable=False
    )

    description = db.Column(
        db.Text,
        nullable=True
    )

    is_active = db.Column(
        db.Boolean,
        nullable=False,
        server_default=db.true()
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

        db.UniqueConstraint(
            "slug",
            name="uq_category_slug"
        ),

        db.CheckConstraint(
            "LENGTH(TRIM(category_name)) > 0",
            name="chk_category_name"
        ),

        db.CheckConstraint(
            "slug = LOWER(slug) "
            "AND slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'",
            name="chk_category_slug"
        ),

        db.CheckConstraint(
            "parent_category_id IS DISTINCT FROM category_id",
            name="chk_category_not_own_parent"
        ),

        db.Index(
            "idx_category_parent",
            "parent_category_id"
        ),
    )

    # Self-referencing relationship.
    parent = db.relationship(
        "Category",
        remote_side=[category_id],
        back_populates="children"
    )

    children = db.relationship(
        "Category",
        back_populates="parent",
        passive_deletes="all"
    )

    # One category can contain many listings.
    listings = db.relationship(
        "Listing",
        back_populates="category",
        passive_deletes="all"
    )

    def __repr__(self):
        return f"<Category {self.category_name}>"
