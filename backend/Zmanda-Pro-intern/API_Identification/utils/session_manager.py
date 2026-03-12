class SessionManager:

    session_key = None
    username = None  # store the logged-in username too

    @classmethod
    def store_session(cls, session_key, username=None):
        cls.session_key = session_key
        if username:
            cls.username = username

    @classmethod
    def get_session_key(cls):
        return cls.session_key if cls.session_key else ""

    @classmethod
    def get_username(cls):
        return cls.username if cls.username else ""

    @classmethod
    def remove_session(cls, session_key=None):
        cls.session_key = None
        cls.username = None