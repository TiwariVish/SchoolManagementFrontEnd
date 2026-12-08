import { Box, Card, Typography, alpha } from '@mui/material';
import type { ReactNode } from 'react';
import { Logo } from '@/layout/Logo';

interface Props {
  children: ReactNode;
  maxWidth?: number;
}

/**
 * Centered authentication layout with a subtle dotted backdrop and bottom-right copyright footer.
 */
export function AuthLayout({ children, maxWidth = 520 }: Props) {
  return (
    <Box
      sx={(theme) => {
        const light = theme.palette.mode === 'light';
        const dotColor = light ? alpha('#475569', 0.45) : alpha('#cbd5e1', 0.25);
        return {
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          p: { xs: 2.5, sm: 4 },
          pb: { xs: 7, sm: 6 },
          bgcolor: light ? '#f5f6f8' : 'background.default',
          backgroundImage: `radial-gradient(${dotColor} 1.5px, transparent 1.5px)`,
          backgroundSize: '18px 18px',
        };
      }}
    >
      <Card
        sx={(theme) => ({
          width: '100%',
          maxWidth,
          borderRadius: '12px',
          p: { xs: 3, sm: 4.5 },
          boxShadow:
            theme.palette.mode === 'light'
              ? '0 12px 36px rgba(15, 23, 42, 0.08), 0 2px 6px rgba(15, 23, 42, 0.04)'
              : '0 16px 40px rgba(0, 0, 0, 0.45)',
        })}
      >
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
          <Logo />
        </Box>
        {children}
      </Card>

      <Typography
        variant="caption"
        color="text.secondary"
        sx={{
          position: 'absolute',
          bottom: 16,
          right: { xs: '50%', sm: 24 },
          transform: { xs: 'translateX(50%)', sm: 'none' },
          whiteSpace: 'nowrap',
        }}
      >
        © {new Date().getFullYear()} iSkool - All rights reserved.
      </Typography>
    </Box>
  );
}
