import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Customers from './pages/Customers';
import Suppliers from './pages/Suppliers';
import SalesOrders from './pages/SalesOrders';
import PurchaseOrders from './pages/PurchaseOrders';
import GRN from './pages/GRN';
import Invoices from './pages/Invoices';
import Reports from './pages/Reports';

const theme = createTheme({
  palette: {
    primary: { main: '#1e40af' },
    secondary: { main: '#7c3aed' },
    background: { default: '#f1f5f9' },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", sans-serif',
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 8, textTransform: 'none', fontWeight: 600 },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: { borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.12)' },
      },
    },
  },
});

const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
};

const AppRoutes = () => {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" replace />} />
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="products" element={
          <PrivateRoute roles={['ADMIN', 'INVENTORY_MANAGER', 'SALES_EXECUTIVE', 'PURCHASE_MANAGER']}>
            <Products />
          </PrivateRoute>
        } />
        <Route path="customers" element={
          <PrivateRoute roles={['ADMIN', 'SALES_EXECUTIVE']}>
            <Customers />
          </PrivateRoute>
        } />
        <Route path="suppliers" element={
          <PrivateRoute roles={['ADMIN', 'PURCHASE_MANAGER']}>
            <Suppliers />
          </PrivateRoute>
        } />
        <Route path="sales-orders" element={
          <PrivateRoute roles={['ADMIN', 'SALES_EXECUTIVE']}>
            <SalesOrders />
          </PrivateRoute>
        } />
        <Route path="purchase-orders" element={
          <PrivateRoute roles={['ADMIN', 'PURCHASE_MANAGER']}>
            <PurchaseOrders />
          </PrivateRoute>
        } />
        <Route path="grn" element={
          <PrivateRoute roles={['ADMIN', 'INVENTORY_MANAGER', 'PURCHASE_MANAGER']}>
            <GRN />
          </PrivateRoute>
        } />
        <Route path="invoices" element={
          <PrivateRoute roles={['ADMIN', 'ACCOUNTANT', 'SALES_EXECUTIVE']}>
            <Invoices />
          </PrivateRoute>
        } />
        <Route path="reports" element={
          <PrivateRoute roles={['ADMIN', 'ACCOUNTANT']}>
            <Reports />
          </PrivateRoute>
        } />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
