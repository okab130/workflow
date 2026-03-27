import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Card, CardContent, TextField, Button, Typography,
  CircularProgress, Alert, Divider, Stack,
} from '@mui/material';
import { LockOutlined as LockIcon } from '@mui/icons-material';
import { useAuthStore } from '../store/authStore';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!email) { setError('メールアドレスを入力してください'); return; }
    setLoading(true);
    setError('');
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch {
      setError('ログインに失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (emailAddr: string) => {
    setEmail(emailAddr);
    setPassword('password');
    setLoading(true);
    try {
      await login(emailAddr, 'password');
      navigate('/dashboard');
    } catch {
      setError('ログインに失敗しました');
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
        bgcolor: 'primary.main',
        backgroundImage: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
      }}
    >
      <Card sx={{ width: '100%', maxWidth: 420, mx: 2, borderRadius: 3, boxShadow: 8 }}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Box
              sx={{
                width: 64, height: 64, borderRadius: '50%',
                bgcolor: 'primary.main', display: 'flex',
                alignItems: 'center', justifyContent: 'center', mx: 'auto', mb: 2,
              }}
            >
              <LockIcon sx={{ color: 'white', fontSize: 32 }} />
            </Box>
            <Typography variant="h4" fontWeight="bold" color="primary">WorkFlow Pro</Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              社内ワークフロー管理システム
            </Typography>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <Box component="form" onSubmit={handleLogin}>
            <TextField
              fullWidth label="メールアドレス" type="email" margin="normal"
              value={email} onChange={e => setEmail(e.target.value)} autoFocus
            />
            <TextField
              fullWidth label="パスワード" type="password" margin="normal"
              value={password} onChange={e => setPassword(e.target.value)}
            />
            <Button
              fullWidth variant="contained" size="large" type="submit"
              disabled={loading} sx={{ mt: 2, py: 1.5, fontSize: 16 }}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'ログイン'}
            </Button>
          </Box>

          <Divider sx={{ my: 3 }}>クイックログイン</Divider>

          <Stack spacing={1}>
            <Button
              fullWidth variant="outlined" color="primary"
              onClick={() => quickLogin('yamada@example.com')}
              disabled={loading}
            >
              管理者でログイン（山田 太郎）
            </Button>
            <Button
              fullWidth variant="outlined" color="secondary"
              onClick={() => quickLogin('tanaka@example.com')}
              disabled={loading}
            >
              一般ユーザーでログイン（田中 次郎）
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
