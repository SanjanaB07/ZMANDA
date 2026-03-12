import React, { useState } from 'react';
import { loginUser } from './api';
import './LoginPage.css';

export default function LoginPage({ onLoginSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    const username = e.target.username.value.trim();
    const password = e.target.password.value.trim();

    if (!username || !password) {
      setError('Username and password are required.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const sessionData = await loginUser(username, password);
      // Pass both the raw session response and the username up to App
      onLoginSuccess({ username, sessionData });
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <header className="simple-header">
        <h1>Zmanda Pro</h1>
        <p>Backup Management Console</p>
      </header>

      <main className="simple-main">
        <form className="simple-form" onSubmit={handleSubmit}>
          <h2>Login</h2>

          <div className="simple-field">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              name="username"
              type="text"
              placeholder="Enter username"
              autoComplete="username"
            />
          </div>

          <div className="simple-field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Enter password"
              autoComplete="current-password"
            />
          </div>

          {error && (
            <p style={{ color: 'red', fontSize: '13px', marginTop: '8px' }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            className="simple-button"
            disabled={loading}
          >
            {loading ? 'Logging in…' : 'Login'}
          </button>
        </form>
      </main>
    </div>
  );
}