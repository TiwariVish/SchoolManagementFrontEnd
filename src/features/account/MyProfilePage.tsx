import { zodResolver } from '@hookform/resolvers/zod';
import BadgeRoundedIcon from '@mui/icons-material/BadgeRounded';
import KeyRoundedIcon from '@mui/icons-material/KeyRounded';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Divider,
  Grid,
  Stack,
  Typography,
} from '@mui/material';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link as RouterLink } from 'react-router-dom';
import { z } from 'zod';
import { applyFieldErrors } from '@/api/errors';
import { useMyProfile, useSubjects, useUpdateMyProfile } from '@/api/hooks';
import { useAuth } from '@/app/auth';
import { FormText } from '@/components/form';
import { LoadingButton } from '@/components/LoadingButton';
import { PageHeader } from '@/components/PageHeader';
import { ErrorState, LoadingState } from '@/components/states';
import { StatusChip } from '@/components/StatusChip';
import { colorFor, formatDate, initials, titleCase } from '@/lib/format';
import { useNotify } from '@/lib/notify';

const schema = z.object({
  name: z.string().trim().min(2, 'Enter your full name').max(120),
  phone: z.union([z.literal(''), z.string().trim().regex(/^\+?[0-9]{7,15}$/, '7–15 digits')]),
});
type Values = z.infer<typeof schema>;

/**
 * Signed-in user and staff profile page.
 */
export function MyProfilePage() {
  const { me, labels, can, refreshMe } = useAuth();
  const notify = useNotify();
  const { data, isLoading, error, refetch } = useMyProfile();
  const updateProfile = useUpdateMyProfile();
  const { data: subjectsData } = useSubjects({ limit: 100 }, can('academic.read'));

  const { control, handleSubmit, reset, setError, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', phone: '' },
  });

  useEffect(() => {
    if (!data) return;
    reset({
      name: data.user.name,
      phone: data.user.phone ?? '',
    });
  }, [data, reset]);

  if (isLoading) return <LoadingState />;
  if (error || !data) return <ErrorState error={error} onRetry={refetch} />;

  const { user, employee } = data;
  const subjects = (employee?.subjectIds ?? []).map(
    (id) => subjectsData?.items.find((s) => s.id === id)?.name ?? id,
  );

  const submit = handleSubmit(async (values) => {
    try {
      await updateProfile.mutateAsync({ name: values.name, phone: values.phone });
      await refreshMe();
      notify.success('Profile updated');
    } catch (err) {
      if (!applyFieldErrors(err, setError)) notify.error(err);
    }
  });

  return (
    <>
      <PageHeader
        title="My profile"
        subtitle="Manage your personal account details and view your staff record."
        actions={
          <Button variant="outlined" startIcon={<KeyRoundedIcon />} component={RouterLink} to="/account/password">
            Change password
          </Button>
        }
      />

      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={7}>
          <Card component="form" noValidate onSubmit={submit}>
            <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }} sx={{ mb: 3 }}>
                <Avatar sx={{ width: 56, height: 56, fontSize: 20, fontWeight: 700, bgcolor: colorFor(user.name) }}>
                  {initials(user.name)}
                </Avatar>
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="h6" noWrap>
                    {user.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" noWrap>
                    {user.email}
                  </Typography>
                  <Stack direction="row" spacing={0.75} sx={{ mt: 1 }} flexWrap="wrap" useFlexGap>
                    {me?.roles.map((role) => (
                      <Chip key={role} size="small" label={titleCase(role)} />
                    ))}
                    {me?.institute.name && <Chip size="small" variant="outlined" label={me.institute.name} />}
                  </Stack>
                </Box>
              </Stack>

              <Divider sx={{ mb: 2.5 }} />

              <Stack spacing={2.25}>
                <FormText control={control} name="name" label="Full name" />
                <FormText control={control} name="phone" label="Phone" placeholder="e.g. +919876543210" />
                <Box>
                  <Typography variant="caption" color="text.secondary" display="block">
                    Email address
                  </Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {user.email}
                  </Typography>
                </Box>
                <Stack direction="row" spacing={1.5}>
                  <LoadingButton
                    type="submit"
                    variant="contained"
                    loading={formState.isSubmitting || updateProfile.isPending}
                    disabled={!formState.isDirty}
                  >
                    Save changes
                  </LoadingButton>
                  {formState.isDirty && (
                    <Button
                      color="inherit"
                      onClick={() => reset({ name: user.name, phone: user.phone ?? '' })}
                      disabled={formState.isSubmitting || updateProfile.isPending}
                    >
                      Discard
                    </Button>
                  )}
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={5}>
          <Card sx={{ height: '100%' }}>
            <CardHeader
              title="Staff details"
              subheader="Employment record linked to your login"
              avatar={<BadgeRoundedIcon color="primary" />}
            />
            <CardContent>
              {employee ? (
                <Stack spacing={1.5}>
                  <ProfileRow label="Employee code" value={<Chip size="small" variant="outlined" label={employee.employeeCode} />} />
                  <ProfileRow label="Category" value={<StatusChip value={employee.category} />} />
                  <ProfileRow
                    label="Designation"
                    value={employee.designation ?? (employee.category === 'TEACHING' ? labels.teacher : 'Staff')}
                  />
                  <ProfileRow label="Department" value={employee.department ?? '—'} />
                  <ProfileRow label="Joining date" value={employee.joiningDate ? formatDate(employee.joiningDate) : '—'} />
                  <ProfileRow label="Status" value={<StatusChip value={employee.status} />} />
                  {subjects.length > 0 && (
                    <Box sx={{ pt: 1 }}>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        Assigned subjects
                      </Typography>
                      <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                        {subjects.map((subject) => (
                          <Chip key={subject} size="small" label={subject} variant="outlined" />
                        ))}
                      </Stack>
                    </Box>
                  )}
                </Stack>
              ) : (
                <Alert severity="info">
                  No staff record is linked to this login. Ask your administrator to link a staff profile if needed.
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </>
  );
}

function ProfileRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body2" fontWeight={600} component="div" sx={{ textAlign: 'right' }}>
        {value}
      </Typography>
    </Stack>
  );
}
