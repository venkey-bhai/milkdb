from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.db.database import engine, get_db
from app.db.models import CompanySetting
from app.schemas.settings import DeletePermissionUpdate, SettingsUpdate

router = APIRouter(tags=["Settings"])


def get_or_create_settings(db: Session) -> CompanySetting:
    CompanySetting.__table__.create(bind=engine, checkfirst=True)
    setting = db.query(CompanySetting).first()
    if not setting:
        setting = CompanySetting(
            company_name="",
            address="",
            contact_details="",
            email="",
            delete_enabled=False,
        )
        db.add(setting)
        db.commit()
        db.refresh(setting)
    return setting


@router.get("/settings")
def get_settings(db: Session = Depends(get_db)):
    setting = get_or_create_settings(db)
    return {
        "success": True,
        "data": {
            "id": setting.id,
            "company_name": setting.company_name or "",
            "address": setting.address or "",
            "contact_details": setting.contact_details or "",
            "email": setting.email or "",
            "delete_enabled": bool(setting.delete_enabled),
        },
    }


@router.put("/settings")
def update_settings(
    payload: SettingsUpdate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    setting = get_or_create_settings(db)
    setting.company_name = payload.company_name.strip()
    setting.address = payload.address.strip()
    setting.contact_details = payload.contact_details.strip()
    setting.email = payload.email.strip()
    setting.delete_enabled = bool(payload.delete_enabled)

    db.commit()
    db.refresh(setting)

    return {
        "success": True,
        "message": "Settings saved successfully",
        "data": {
            "id": setting.id,
            "company_name": setting.company_name or "",
            "address": setting.address or "",
            "contact_details": setting.contact_details or "",
            "email": setting.email or "",
            "delete_enabled": bool(setting.delete_enabled),
        },
    }


@router.patch("/settings/delete-permission")
def update_delete_permission(
    payload: DeletePermissionUpdate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    setting = get_or_create_settings(db)
    setting.delete_enabled = bool(payload.delete_enabled)

    db.commit()
    db.refresh(setting)

    return {
        "success": True,
        "message": (
            "Delete buttons enabled"
            if setting.delete_enabled
            else "Delete buttons disabled"
        ),
        "data": {
            "id": setting.id,
            "company_name": setting.company_name or "",
            "address": setting.address or "",
            "contact_details": setting.contact_details or "",
            "email": setting.email or "",
            "delete_enabled": bool(setting.delete_enabled),
        },
    }
