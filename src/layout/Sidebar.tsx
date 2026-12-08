import {
  Box,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  Stack,
  Tooltip,
  alpha,
} from '@mui/material';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '@/app/auth';
import { Logo } from './Logo';
import { buildFooterNav, buildNav, type NavItem } from './nav';

export const SIDEBAR_WIDTH = 268;
export const SIDEBAR_COLLAPSED = 80;

function SidebarNavItem({
  item,
  active,
  collapsed,
  onNavigate,
  onClick,
}: {
  item: NavItem;
  active: boolean;
  collapsed: boolean;
  onNavigate?: () => void;
  onClick?: () => void;
}) {
  const button = onClick ? (
    <ListItemButton
      onClick={onClick}
      selected={active}
      sx={(theme) => ({
        mb: 0.5,
        py: 1,
        px: 1.5,
        justifyContent: collapsed ? 'center' : 'flex-start',
        color: 'text.secondary',
        '&.Mui-selected': {
          color: 'primary.main',
          bgcolor: alpha(theme.palette.primary.main, theme.palette.mode === 'light' ? 0.09 : 0.18),
          '& .MuiListItemIcon-root': { color: 'primary.main' },
        },
        '&.Mui-selected:hover': { bgcolor: alpha(theme.palette.primary.main, 0.14) },
      })}
    >
      <ListItemIcon sx={{ minWidth: collapsed ? 0 : 38, color: 'inherit', '& svg': { fontSize: 21 } }}>
        {item.icon}
      </ListItemIcon>
      {!collapsed && (
        <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: active ? 650 : 550, fontSize: '0.9rem' }} />
      )}
    </ListItemButton>
  ) : (
    <ListItemButton
      component={NavLink}
      to={item.to}
      onClick={onNavigate}
      selected={active}
      sx={(theme) => ({
        mb: 0.5,
        py: 1,
        px: 1.5,
        justifyContent: collapsed ? 'center' : 'flex-start',
        color: 'text.secondary',
        '&.Mui-selected': {
          color: 'primary.main',
          bgcolor: alpha(theme.palette.primary.main, theme.palette.mode === 'light' ? 0.09 : 0.18),
          '& .MuiListItemIcon-root': { color: 'primary.main' },
        },
        '&.Mui-selected:hover': { bgcolor: alpha(theme.palette.primary.main, 0.14) },
      })}
    >
      <ListItemIcon sx={{ minWidth: collapsed ? 0 : 38, color: 'inherit', '& svg': { fontSize: 21 } }}>
        {item.icon}
      </ListItemIcon>
      {!collapsed && (
        <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: active ? 650 : 550, fontSize: '0.9rem' }} />
      )}
    </ListItemButton>
  );

  return collapsed ? (
    <Tooltip title={item.label} placement="right">
      {button}
    </Tooltip>
  ) : (
    button
  );
}

export function Sidebar({
  collapsed,
  onNavigate,
  settingsOpen,
  onToggleSettings,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
  settingsOpen?: boolean;
  onToggleSettings?: () => void;
}) {
  const auth = useAuth();
  const { pathname } = useLocation();
  const groups = buildNav(auth);
  const footerItems = buildFooterNav();

  const isActive = (to: string) => (to === '/' ? pathname === '/' : pathname.startsWith(to));
  const isSettingsActive =
    Boolean(settingsOpen) ||
    pathname.startsWith('/settings') ||
    pathname.startsWith('/profile') ||
    pathname.startsWith('/account/password');

  return (
    <Stack sx={{ height: '100%' }}>
      <Box sx={{ px: collapsed ? 2.5 : 3, py: 2.5, display: 'flex', alignItems: 'center', minHeight: 72 }}>
        <Logo collapsed={collapsed} />
      </Box>

      <Box sx={{ flex: 1, overflowY: 'auto', px: collapsed ? 1.5 : 2, pb: 2 }}>
        {groups.map((group, index) => (
          <List
            key={group.title ?? `group-${index}`}
            dense
            subheader={
              collapsed ? (
                <Box sx={{ height: 12 }} />
              ) : group.title ? (
                <ListSubheader disableSticky sx={{ bgcolor: 'transparent', lineHeight: '36px', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', px: 1.5 }}>
                  {group.title}
                </ListSubheader>
              ) : undefined
            }
          >
            {group.items.map((item) => (
              <SidebarNavItem
                key={item.to}
                item={item}
                active={isActive(item.to)}
                collapsed={collapsed}
                onNavigate={onNavigate}
              />
            ))}
          </List>
        ))}
      </Box>

      {footerItems.length > 0 && (
        <Box sx={{ px: collapsed ? 1.5 : 2, py: 1.5, borderTop: 1, borderColor: 'divider' }}>
          <List dense disablePadding>
            {footerItems.map((item) => (
              <SidebarNavItem
                key={item.to}
                item={item}
                active={item.to === '/settings' ? isSettingsActive : isActive(item.to)}
                collapsed={collapsed}
                onNavigate={onNavigate}
                onClick={item.to === '/settings' ? onToggleSettings : undefined}
              />
            ))}
          </List>
        </Box>
      )}
    </Stack>
  );
}
