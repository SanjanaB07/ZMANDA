import requests
from fastapi import HTTPException
from config import BASE_URL


def make_request(endpoint, payload=None):
    url = f"{BASE_URL.rstrip('/')}/{endpoint.lstrip('/')}"

    headers = {
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
        "X-Requested-With": "XMLHttpRequest",
        "Origin": BASE_URL,
        "Accept": "application/json",
    }

    try:
        response = requests.post(url, data=payload, headers=headers)
        response.raise_for_status()
        data = response.json()

        # Zmanda returns errors wrapped in 200 responses:
        # { "Status": 403, "Message": "Invalid authentication" }
        # Raise a proper HTTP error so FastAPI surfaces it correctly
        if isinstance(data, dict) and data.get("Status") in (401, 403):
            raise HTTPException(
                status_code=data["Status"],
                detail=data.get("Message", "Authentication failed")
            )

        return data

    except HTTPException:
        raise  # re-raise FastAPI HTTP exceptions as-is

    except Exception as e:
        return {"error": str(e)}