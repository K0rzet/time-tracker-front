import { Container, TextInput, PasswordInput, Button, Paper, Title, Text, Group, Alert, Divider, Stack } from '@mantine/core'
import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { Link } from 'react-router-dom'
import { IconAlertCircle } from '@tabler/icons-react'

export function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [resetEmail, setResetEmail] = useState('')
  const [showResetPassword, setShowResetPassword] = useState(false)
  const { login, isLoginPending, loginError, resetPassword, isResetPasswordPending } = useAuth()

  useEffect(() => {
    // Проверяем наличие adminRights в localStorage
    const adminRights = localStorage.getItem('adminRights')
    setShowResetPassword(adminRights === 'true')
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    login({ email, password })
  }

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault()
    if (resetEmail.trim()) {
      resetPassword({ email: resetEmail })
      setResetEmail('')
    }
  }

  return (
    <Container size={420} my={40}>
      <Title ta="center">Вход</Title>
      <Paper withBorder shadow="md" p={30} mt={30} radius="md">
        <form onSubmit={handleSubmit}>
          {loginError && (
            <Alert icon={<IconAlertCircle size={16} />} color="red" mb="md">
              {loginError}
            </Alert>
          )}
          <TextInput
            label="Email"
            placeholder="you@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <PasswordInput
            label="Пароль"
            placeholder="Ваш пароль"
            required
            mt="md"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button type="submit" fullWidth mt="xl" loading={isLoginPending}>
            Войти
          </Button>
        </form>

        {showResetPassword && (
          <>
            <Divider my="xl" label="Восстановление пароля" labelPosition="center" />
            <form onSubmit={handleResetPassword}>
              <Stack gap="md">
                <TextInput
                  label="Email для восстановления"
                  placeholder="you@example.com"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  required
                />
                <Button 
                  type="submit" 
                  fullWidth 
                  loading={isResetPasswordPending}
                  variant="light"
                  color="blue"
                >
                  Восстановить пароль
                </Button>
              </Stack>
            </form>
          </>
        )}

        <Group justify="center" mt="md">
          <Text size="sm">
            Нет аккаунта?{' '}
            <Text component={Link} to="/register" size="sm" c="blue">
              Зарегистрироваться
            </Text>
          </Text>
        </Group>
      </Paper>
    </Container>
  )
} 