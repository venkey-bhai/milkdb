from pydantic import BaseModel


class SettingsUpdate(BaseModel):
    company_name: str = ""
    address: str = ""
    contact_details: str = ""
    email: str = ""
    delete_enabled: bool = False


class DeletePermissionUpdate(BaseModel):
    delete_enabled: bool
