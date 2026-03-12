import React, { useState } from 'react';
import LoginPage from './LoginPage';
import MainPage from './MainPage';
import { logoutUser } from './api';

function App() {
  const [session, setSession] = useState(null); // { username, sessionData }

  const handleLoginSuccess = (sessionInfo) => {
    setSession(sessionInfo);
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (err) {
      console.warn('Logout API error (session cleared locally anyway):', err);
    }
    setSession(null);
  };

  if (!session) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <MainPage
      username={session.username}
      sessionData={session.sessionData}
      onLogout={handleLogout}
    />
  );
}

export default App;