import AccountTreeRoundedIcon from '@mui/icons-material/AccountTreeRounded';
import AdminPanelSettingsRoundedIcon from '@mui/icons-material/AdminPanelSettingsRounded';
import ApartmentRoundedIcon from '@mui/icons-material/ApartmentRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import EventAvailableRoundedIcon from '@mui/icons-material/EventAvailableRounded';
import GradingRoundedIcon from '@mui/icons-material/GradingRounded';
import KeyRoundedIcon from '@mui/icons-material/KeyRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import TagRoundedIcon from '@mui/icons-material/TagRounded';
import TranslateRoundedIcon from '@mui/icons-material/TranslateRounded';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import {
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  Stack,
  Typography,
  alpha,
} from '@mui/material';
import type { ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '@/app/auth';

interface DrawerItem {
  label: string;
  to: string;
  icon: ReactNode;
  match: (pathname: string, search: string) => boolean;
}

interface DrawerSection {
  title: string;
  items: DrawerItem[];
}

/**
 * Side drawer displaying Settings sub-modules, account profile, and administration shortcuts.
 */
export function SettingsDrawer({
  open,
  sidebarWidth,
  onClose,
}: {
  open: boolean;
  sidebarWidth: number;
  onClose: () => void;
}) {
  const { can } = useAuth();
  const { pathname, search } = useLocation();
  const sectionParam = new URLSearchParams(search).get('section') ?? 'labels';

  const sections: DrawerSection[] = [
    {
      title: 'My account',
      items: [
        {
          label: 'My profile',
          to: '/profile',
          icon: <PersonRoundedIcon />,
          match: (p) => p === '/profile',
        },
        {
          label: 'Change password',
          to: '/account/password',
          icon: <KeyRoundedIcon />,
          match: (p) => p === '/account/password',
        },
      ],
    },
    ...(can('settings.read')
      ? [
          {
            title: 'Institute settings',
            items: [
              {
                label: 'Terminology',
                to: '/settings?section=labels',
                icon: <TranslateRoundedIcon />,
                match: (p: string) => p === '/settings' && sectionParam === 'labels',
              },
              {
                label: 'General',
                to: '/settings?section=general',
                icon: <TuneRoundedIcon />,
                match: (p: string) => p === '/settings' && sectionParam === 'general',
              },
              {
                label: 'Structure',
                to: '/settings?section=structure',
                icon: <AccountTreeRoundedIcon />,
                match: (p: string) => p === '/settings' && sectionParam === 'structure',
              },
              {
                label: 'Attendance',
                to: '/settings?section=attendance',
                icon: <EventAvailableRoundedIcon />,
                match: (p: string) => p === '/settings' && sectionParam === 'attendance',
              },
              {
                label: 'Assessment',
                to: '/settings?section=assessment',
                icon: <GradingRoundedIcon />,
                match: (p: string) => p === '/settings' && sectionParam === 'assessment',
              },
              {
                label: 'Number formats',
                to: '/settings?section=idFormats',
                icon: <TagRoundedIcon />,
                match: (p: string) => p === '/settings' && sectionParam === 'idFormats',
              },
            ],
          },
        ]
      : []),
    ...(can('institute.read') || can('roles.read')
      ? [
          {
            title: 'Administration',
            items: [
              ...(can('institute.read')
                ? [
                    {
                      label: 'Institute',
                      to: '/institute',
                      icon: <ApartmentRoundedIcon />,
                      match: (p: string) => p === '/institute',
                    },
                  ]
                : []),
              ...(can('roles.read')
                ? [
                    {
                      label: 'Roles & access',
                      to: '/roles',
                      icon: <AdminPanelSettingsRoundedIcon />,
                      match: (p: string) => p === '/roles',
                    },
                  ]
                : []),
            ],
          },
        ]
      : []),
  ];

  return (
    <Drawer
      anchor="left"
      open={open}
      onClose={onClose}
      sx={{ zIndex: (t) => t.zIndex.drawer }}
      slotProps={{
        backdrop: {
          sx: { left: { xs: 0, lg: sidebarWidth } },
        },
      }}
      PaperProps={{
        sx: {
          width: 280,
          left: { xs: 0, lg: sidebarWidth },
          borderRight: 1,
          borderColor: 'divider',
        },
      }}
    >
      <Stack sx={{ height: '100%' }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2.5, py: 2, minHeight: 68 }}>
          <Box>
            <Typography variant="subtitle1" fontWeight={700}>
              Settings
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Account &amp; institute preferences
            </Typography>
          </Box>
          <IconButton size="small" onClick={onClose} aria-label="Close settings menu">
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        </Stack>
        <Divider />

        <Box sx={{ flex: 1, overflowY: 'auto', px: 1.5, py: 1.5 }}>
          {sections.map((section) => (
            <List
              key={section.title}
              dense
              subheader={
                <ListSubheader
                  disableSticky
                  sx={{
                    bgcolor: 'transparent',
                    lineHeight: '34px',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    px: 1.5,
                  }}
                >
                  {section.title}
                </ListSubheader>
              }
            >
              {section.items.map((item) => {
                const active = item.match(pathname, search);
                return (
                  <ListItemButton
                    key={item.to}
                    component={NavLink}
                    to={item.to}
                    onClick={onClose}
                    selected={active}
                    sx={(theme) => ({
                      mb: 0.5,
                      py: 0.9,
                      px: 1.5,
                      color: 'text.secondary',
                      '&.Mui-selected': {
                        color: 'primary.main',
                        bgcolor: alpha(theme.palette.primary.main, theme.palette.mode === 'light' ? 0.09 : 0.18),
                        '& .MuiListItemIcon-root': { color: 'primary.main' },
                      },
                      '&.Mui-selected:hover': { bgcolor: alpha(theme.palette.primary.main, 0.14) },
                    })}
                  >
                    <ListItemIcon sx={{ minWidth: 36, color: 'inherit', '& svg': { fontSize: 20 } }}>
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText
                      primary={item.label}
                      primaryTypographyProps={{ fontWeight: active ? 650 : 550, fontSize: '0.88rem' }}
                    />
                  </ListItemButton>
                );
              })}
            </List>
          ))}
        </Box>
      </Stack>
    </Drawer>
  );
}
