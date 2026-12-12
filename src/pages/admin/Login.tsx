import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Alert,
  Paper
} from '@mui/material';
import { Helmet } from 'react-helmet';
import './admin.css';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }

      navigate('/admin/blogs');
    } catch (err: any) {
      setError(err.message || 'Invalid username or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FAFAF8',
        px: 2
      }}
    >
      <Helmet>
        <title>Admin Login | FreeEditingTools</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <Paper
        elevation={0}
        sx={{
          maxWidth: 420,
          width: '100%',
          p: 4,
          borderRadius: 3,
          border: '1px solid #E8E4D9',
          boxShadow: '0 12px 36px rgba(24, 35, 71, 0.08)',
          backgroundColor: '#ffffff'
        }}
      >
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Typography
            sx={{
              fontWeight: 800,
              fontSize: 24,
              color: '#182347',
              letterSpacing: '-0.02em'
            }}
          >
            FreeEditingTools
          </Typography>
          <Typography
            sx={{
              fontSize: 13,
              fontWeight: 600,
              color: '#4056A1',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              mt: 0.5
            }}
          >
            Staff Editorial Portal
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleLogin}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <TextField
              label="Username"
              variant="outlined"
              fullWidth
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoFocus
              size="small"
            />

            <TextField
              label="Password"
              type="password"
              variant="outlined"
              fullWidth
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              size="small"
            />

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={loading}
              sx={{
                py: 1.2,
                mt: 1,
                backgroundColor: '#182347',
                color: '#ffffff',
                fontWeight: 600,
                borderRadius: 2,
                textTransform: 'none',
                fontSize: 15,
                '&:hover': { backgroundColor: '#2a3a6e' }
              }}
            >
              {loading ? 'Authenticating...' : 'Sign In to Portal'}
            </Button>
          </Box>
        </form>

        <Typography
          sx={{ textAlign: 'center', fontSize: 12, color: '#8c94a6', mt: 4 }}
        >
          Protected editorial area • Authorized access only
        </Typography>
      </Paper>
    </Box>
  );
}
