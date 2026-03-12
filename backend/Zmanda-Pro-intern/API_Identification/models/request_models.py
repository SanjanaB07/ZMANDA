from pydantic import BaseModel, Field
from utils.session_manager import SessionManager
from config import USERNAME


class UserSessionStart(BaseModel):
    Username: str
    Password: str
    AuthType: str = "Password"
    SelfAddress: str = "https://interns.pro-qa.zmanda.com/"


class GeneralPayload(BaseModel):
    Username: str
    SessionKey: str
    AuthType: str = "SessionKey"


class GetUserData(BaseModel):
    TargetUser: str
    Username: str = USERNAME
    # Always return a string — SessionManager.get_session_key() returns {}
    # when not set, which breaks Pydantic validation
    SessionKey: str = Field(default_factory=lambda: str(SessionManager.get_session_key() or ""))
    AuthType: str = "SessionKey"