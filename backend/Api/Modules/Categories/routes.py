from flask import Blueprint, jsonify
from sqlalchemy import select

from backend.Api.extensions import db
from backend.Api.Models.category import Category


categories_bp = Blueprint("categories", __name__)


@categories_bp.get("")
def get_categories():
    """
    Return all active marketplace categories as a hierarchy.

    Supports:
    - Main categories
    - Subcategories
    - Nested subcategories
    """

    statement = (
        select(Category)
        .where(Category.is_active.is_(True))
        .order_by(Category.category_name.asc())
    )

    categories = db.session.scalars(statement).all()

    category_map = {}

    # First create a representation of every category.
    for category in categories:
        category_map[category.category_id] = {
            "category_id": category.category_id,
            "category_name": category.category_name,
            "slug": category.slug,
            "description": category.description,
            "parent_category_id": category.parent_category_id,
            "children": [],
        }

    # Then construct the hierarchy.
    root_categories = []

    for category in categories:
        current = category_map[category.category_id]
        parent_id = category.parent_category_id

        if parent_id is None:
            root_categories.append(current)

        elif parent_id in category_map:
            category_map[parent_id]["children"].append(current)

    return jsonify({
        "categories": root_categories,
        "count": len(categories),
    }), 200
