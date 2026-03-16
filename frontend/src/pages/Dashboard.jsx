import React, { useEffect, useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Chip, CircularProgress,
  List, ListItem, ListItemText, ListItemSecondaryAction, Avatar
} from '@mui/material';
import {
  TrendingUp, ShoppingCart, Warning, Receipt,
  ArrowUpward, ArrowDownward
} from '@mui/icons-material';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Legend
} from 'recharts';
import { dashboardAPI } from '../services/api';

const KpiCard = ({ title, value, subtitle, icon, color, trend }) => (
  <Card>
    <CardContent sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="body2" color="text.secondary" mb={0.5}>{title}</Typography>
          <Typography variant="h4" fontWeight={700} sx={{ color }}>
            {value}
          </Typography>
          {subtitle && (
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5, gap: 0.5 }}>
              {trend === 'up' && <ArrowUpward sx={{ fontSize: 14, color: 'success.main' }} />}
              {trend === 'down' && <ArrowDownward sx={{ fontSize: 14, color: 'error.main' }} />}
              <Typography variant="caption" color="text.secondary">{subtitle}</Typography>
            </Box>
          )}
        </Box>
        <Avatar sx={{ bgcolor: color + '20', width: 48, height: 48 }}>
          {React.cloneElement(icon, { sx: { color } })}
        </Avatar>
      </Box>
    </CardContent>
  </Card>
);

export default function Dashboard() {
  const [sales, setSales] = useState(null);
  const [purchases, setPurchases] = useState(null);
  const [stockAlerts, setStockAlerts] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dashboardAPI.getSalesSummary(),
      dashboardAPI.getPurchaseSummary(),
      dashboardAPI.getStockAlerts(),
      dashboardAPI.getTopProducts(),
    ]).then(([s, p, sa, tp]) => {
      setSales(s.data);
      setPurchases(p.data);
      setStockAlerts(sa.data);
      setTopProducts(tp.data);
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
      <CircularProgress size={48} />
    </Box>
  );

  const fmt = (n) => n != null ? `₹${Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 })}` : '₹0';

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} mb={3}>Dashboard Overview</Typography>

      {/* KPI Cards */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} sm={6} lg={3}>
          <KpiCard
            title="Sales This Month" value={fmt(sales?.totalSalesThisMonth)}
            subtitle="vs last month" icon={<TrendingUp />} color="#1e40af" trend="up"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <KpiCard
            title="Total Orders" value={sales?.totalOrders || 0}
            subtitle={`${sales?.pendingOrders || 0} pending`}
            icon={<ShoppingCart />} color="#7c3aed"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <KpiCard
            title="Purchases This Month" value={fmt(purchases?.totalPurchasesThisMonth)}
            subtitle={`${purchases?.totalOrders || 0} total POs`}
            icon={<Receipt />} color="#059669"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <KpiCard
            title="Low Stock Alerts" value={stockAlerts.length}
            subtitle="products need reorder" icon={<Warning />} color="#dc2626" trend={stockAlerts.length > 0 ? 'down' : undefined}
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Sales Chart */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} mb={2}>Sales Trend (Last 6 Months)</Typography>
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={sales?.monthlySales || []}>
                  <defs>
                    <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1e40af" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#1e40af" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(v) => [`₹${Number(v).toLocaleString()}`, 'Revenue']} />
                  <Area type="monotone" dataKey="amount" stroke="#1e40af" strokeWidth={2}
                    fill="url(#salesGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Stock Alerts */}
        <Grid item xs={12} lg={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" fontWeight={600}>Low Stock Alerts</Typography>
                <Chip label={stockAlerts.length} color="error" size="small" />
              </Box>
              {stockAlerts.length === 0 ? (
                <Typography color="text.secondary" variant="body2">All products are well stocked!</Typography>
              ) : (
                <List dense disablePadding>
                  {stockAlerts.slice(0, 8).map((item) => (
                    <ListItem key={item.productId} disablePadding sx={{ py: 0.5 }}>
                      <ListItemText
                        primary={item.productName}
                        secondary={`SKU: ${item.sku}`}
                        primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: 500 }}
                        secondaryTypographyProps={{ fontSize: '0.75rem' }}
                      />
                      <ListItemSecondaryAction>
                        <Chip
                          label={`${item.currentStock} / ${item.reorderLevel}`}
                          color={item.currentStock === 0 ? 'error' : 'warning'}
                          size="small"
                        />
                      </ListItemSecondaryAction>
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Top Products */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} mb={2}>Top Selling Products</Typography>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={topProducts.slice(0, 8)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="productName" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="totalQuantitySold" fill="#1e40af" name="Qty Sold" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
