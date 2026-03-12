from fastapi import APIRouter
from models.request_models import UserSessionStart
from services.service import start_user_session
from services.service import list_users_full
from services.service import logout
from services.service import active_devices
from services.service import user_profile
from models.request_models import GetUserData

router = APIRouter()

#Auth
@router.post("/user/session/start")
def start_session(request: UserSessionStart):

    return start_user_session(request.dict())

#Get all users
@router.get("/admin/list-users-full")
def get_all_users():

    return list_users_full()

#logout
@router.get("/admin/session-revoke")
def revoke_session():

    return logout()

#Active devices
@router.post("/admin/installation/list-active")
def list_active_devices():

    return active_devices()


#get protected items
@router.post("/admin/get-user-profile")
def user_profile_and_protected_items(request: GetUserData):

    return user_profile(request.dict())