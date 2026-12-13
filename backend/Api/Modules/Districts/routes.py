from flask import Blueprint, jsonify
from sqlalchemy import select

from backend.Api.extensions import db
from backend.Api.Models.district import District


districts_bp = Blueprint("districts", __name__)


@districts_bp.get("")
def get_districts():
    """
    Return all Lesotho districts in alphabetical order.
    """

    statement = select(District).order_by(
        District.district_name.asc()
    )

    districts = db.session.scalars(statement).all()

    return jsonify({
        "districts": [
            {
                "district_id": district.district_id,
                "district_name": district.district_name,
            }
            for district in districts
        ],
        "count": len(districts),
    }), 200