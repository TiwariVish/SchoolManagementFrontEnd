import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Box, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { toApiError } from '@/api/errors';
import { useAuth } from '@/app/auth';
import { FormText } from '@/components/form';
import { LoadingButton } from '@/components/LoadingButton';
import { AuthLayout } from '@/features/auth/AuthLayout';
import { PasswordField } from '@/features/auth/PasswordField';

const schema = z.object({
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(1, 'Enter your password'),
});
type Values = z.infer<typeof schema>;

export function PlatformLoginPage() {
  const { platformLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);
  const { control, handleSubmit, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const from = (location.state as { from?: string } | null)?.from ?? '/platform';

  const submit = handleSubmit(async (values) => {
    setError(null);
    try {
      await platformLogin(values);
      navigate(from.startsWith('/platform') ? from : '/platform', { replace: true });
    } catch (err) {
      setError(toApiError(err).message);
    }
  });

  return (
    <AuthLayout>
      <Box sx={{ textAlign: 'center', mb: 3.5 }}>
        <Typography variant="h5" fontWeight={700}>
          Welcome back!
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
          Please enter your credentials to sign in!
        </Typography>
      </Box>

      <Box component="form" noValidate onSubmit={submit}>
        <Stack spacing={2.25}>
          {error && <Alert severity="error">{error}</Alert>}
          <Box>
            <Typography variant="body2" fontWeight={600} sx={{ mb: 0.75 }}>
              Email address
            </Typography>
            <FormText
              control={control}
              name="email"
              type="email"
              placeholder="Enter your email"
              autoComplete="username"
              autoFocus
            />
          </Box>
          <Box>
            <Typography variant="body2" fontWeight={600} sx={{ mb: 0.75 }}>
              Password
            </Typography>
            <PasswordField
              control={control}
              name="password"
              placeholder="Enter your password"
              autoComplete="current-password"
            />
          </Box>
          <LoadingButton type="submit" size="large" variant="contained" loading={formState.isSubmitting} fullWidth sx={{ mt: 0.5 }}>
            Sign in
          </LoadingButton>
        </Stack>
      </Box>

      <Typography variant="caption" color="text.secondary" display="block" textAlign="center" sx={{ mt: 3 }}>
        Platform console for super administrators. School and college staff sign in on the regular login page.
      </Typography>
    </AuthLayout>
  );
}
