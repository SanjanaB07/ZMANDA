from client.http_client import make_request
from utils.session_manager import SessionManager


def start_user_session(payload):
    """Login — stores both the SessionKey AND the Username for reuse."""
    endpoint = "api/v1/hybrid/session/start"
    response = make_request(endpoint, payload)

    if "SessionKey" in response:
        # Use the username that was actually used to log in
        logged_in_user = payload.get("Username", "")
        SessionManager.store_session(response["SessionKey"], logged_in_user)

    return response


def build_auth_payload(extra=None):
    """Builds the base auth payload using the stored session username + key."""
    username = SessionManager.get_username()
    session_key = SessionManager.get_session_key()

    payload = {
        "Username": username,
        "SessionKey": session_key,
        "AuthType": "SessionKey",
    }

    if extra:
        payload.update(extra)

    return payload


def list_users_full():
    endpoint = "api/v1/admin/list-users-full"
    payload = build_auth_payload()
    return make_request(endpoint, payload)


def logout():
    endpoint = "api/v1/admin/account/session-revoke"
    payload = build_auth_payload()
    response = make_request(endpoint, payload)
    SessionManager.remove_session()
    return response


def active_devices():
    endpoint = "api/v1/admin/dispatcher/list-active"
    payload = build_auth_payload({"UserNameFilter": ""})
    return make_request(endpoint, payload)


def user_profile(payload):
    """
    payload comes from the frontend: { TargetUser, Username, SessionKey, AuthType }
    We override Username/SessionKey with the stored session to ensure they're correct.
    """
    endpoint = "api/v1/admin/get-user-profile"

    merged = {
        "TargetUser": payload.get("TargetUser", SessionManager.get_username()),
        "Username": SessionManager.get_username(),
        "SessionKey": SessionManager.get_session_key(),
        "AuthType": "SessionKey",
    }

    return make_request(endpoint, merged)