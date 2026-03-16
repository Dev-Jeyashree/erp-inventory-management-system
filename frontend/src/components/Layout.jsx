import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Drawer, AppBar, Toolbar, Typography, List, ListItem,
  ListItemButton, ListItemIcon, ListItemText, IconButton, Avatar,
  Menu, MenuItem, Divider, Tooltip, Chip, useTheme, useMediaQuery
} from '@mui/material';
import {
  Dashboard, Inventory2, People, LocalShipping, ShoppingCart,
  Receipt, Assignment, FactCheck, BarChart, Menu as MenuIcon,
  Logout, Person, ChevronLeft
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const DRAWER_WIDTH = 260;

const navItems = [
  { label: 'Dashboard', path: '/dashboard', icon: <Dashboard />, roles: ['ADMIN', 'SALES_EXECUTIVE', 'PURCHASE_MANAGER', 'INVENTORY_MANAGER', 'ACCOUNTANT'] },
  { label: 'Products', path: '/products', icon: <Inventory2 />, roles: ['ADMIN', 'INVENTORY_MANAGER', 'SALES_EXECUTIVE', 'PURCHASE_MANAGER'] },
  { label: 'Customers', path: '/customers', icon: <People />, roles: ['ADMIN', 'SALES_EXECUTIVE'] },
  { label: 'Suppliers', path: '/suppliers', icon: <LocalShipping />, roles: ['ADMIN', 'PURCHASE_MANAGER'] },
  { label: 'Sales Orders', path: '/sales-orders', icon: <ShoppingCart />, roles: ['ADMIN', 'SALES_EXECUTIVE'] },
  { label: 'Purchase Orders', path: '/purchase-orders', icon: <Assignment />, roles: ['ADMIN', 'PURCHASE_MANAGER'] },
  { label: 'GRN', path: '/grn', icon: <FactCheck />, roles: ['ADMIN', 'INVENTORY_MANAGER', 'PURCHASE_MANAGER'] },
  { label: 'Invoices', path: '/invoices', icon: <Receipt />, roles: ['ADMIN', 'ACCOUNTANT', 'SALES_EXECUTIVE'] },
  { label: 'Reports', path: '/reports', icon: <BarChart />, roles: ['ADMIN', 'ACCOUNTANT'] },
];

const roleColors = {
  ADMIN: 'error', SALES_EXECUTIVE: 'primary', PURCHASE_MANAGER: 'success',
  INVENTORY_MANAGER: 'warning', ACCOUNTANT: 'secondary'
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [open, setOpen] = useState(!isMobile);
  const [anchorEl, setAnchorEl] = useState(null);

  const visibleItems = navItems.filter(item => item.roles.includes(user?.role));

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: '#0f172a' }}>
      <Box sx={{ p: 2.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          <Typography variant="h6" sx={{ color: 'white', fontWeight: 700, letterSpacing: '-0.5px' }}>
            ⚡ ERP System
          </Typography>
          <Typography variant="caption" sx={{ color: '#64748b' }}>
            Management Platform
          </Typography>
        </Box>
        {isMobile && (
          <IconButton onClick={() => setOpen(false)} sx={{ color: 'white' }}>
            <ChevronLeft />
          </IconButton>
        )}
      </Box>

      <Divider sx={{ borderColor: '#1e293b' }} />

      <List sx={{ flex: 1, px: 1, pt: 1 }}>
        {visibleItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => { navigate(item.path); if (isMobile) setOpen(false); }}
                sx={{
                  borderRadius: 2,
                  color: isActive ? 'white' : '#94a3b8',
                  bgcolor: isActive ? '#1e40af' : 'transparent',
                  '&:hover': { bgcolor: isActive ? '#1e40af' : '#1e293b', color: 'white' },
                  transition: 'all 0.2s',
                }}
              >
                <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
                  {React.cloneElement(item.icon, { fontSize: 'small' })}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: isActive ? 600 : 400 }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Divider sx={{ borderColor: '#1e293b' }} />
      <Box sx={{ p: 2 }}>
        <Box
          sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5, borderRadius: 2, bgcolor: '#1e293b', cursor: 'pointer' }}
          onClick={(e) => setAnchorEl(e.currentTarget)}
        >
          <Avatar sx={{ width: 32, height: 32, bgcolor: '#1e40af', fontSize: '0.875rem' }}>
            {user?.fullName?.[0]}
          </Avatar>
          <Box sx={{ flex: 1, overflow: 'hidden' }}>
            <Typography variant="body2" sx={{ color: 'white', fontWeight: 600, fontSize: '0.8rem' }} noWrap>
              {user?.fullName}
            </Typography>
            <Chip
              label={user?.role?.replace('_', ' ')}
              size="small"
              color={roleColors[user?.role] || 'default'}
              sx={{ height: 16, fontSize: '0.65rem', mt: 0.25 }}
            />
          </Box>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      {isMobile && (
        <AppBar position="fixed" sx={{ bgcolor: '#0f172a', zIndex: theme.zIndex.drawer + 1 }}>
          <Toolbar>
            <IconButton color="inherit" edge="start" onClick={() => setOpen(true)} sx={{ mr: 2 }}>
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>ERP System</Typography>
          </Toolbar>
        </AppBar>
      )}

      <Drawer
        variant={isMobile ? 'temporary' : 'permanent'}
        open={isMobile ? open : true}
        onClose={() => setOpen(false)}
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box', border: 'none' },
        }}
      >
        {drawer}
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, p: 3, mt: isMobile ? 7 : 0, minHeight: '100vh', bgcolor: '#f1f5f9' }}>
        <Outlet />
      </Box>

      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
        <MenuItem disabled>
          <Person sx={{ mr: 1 }} /> {user?.username}
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => { logout(); navigate('/login'); setAnchorEl(null); }}>
          <Logout sx={{ mr: 1 }} /> Logout
        </MenuItem>
      </Menu>
    </Box>
  );
}
