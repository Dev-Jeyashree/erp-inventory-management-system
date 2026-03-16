import React, { useEffect, useState } from 'react';
import {
  Box, Card, CardContent, Typography, Grid, Button, TextField,
  CircularProgress, Alert, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Chip, Divider
} from '@mui/material';
import { BarChart } from '@mui/icons-material';
import {
  AreaChart, Area, BarChart as RBarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { dashboardAPI, productAPI, invoiceAPI } from '../services/api';

const COLORS = ['#1e40af', '#7c3aed', '#059669', '#dc2626', '#d97706', '#0891b2'];

const StatCard = ({ label, value, color = 'primary.main' }) => (
  <Card>
    <CardContent sx={{ py: 2.5, px: 3 }}>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography variant="h5" fontWeight={700} sx={{ color, mt: 0.5 }}>{value}</Typography>
    </CardContent>
  </Card>
);

export default function Reports() {
  const [sales, setSales] = useState(null);
  const [purchases, setPurchases] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [stockAlerts, setStockAlerts] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([
      dashboardAPI.getSalesSummary(),
      dashboardAPI.getPurchaseSummary(),
      dashboardAPI.getTopProducts(),
      dashboardAPI.getStockAlerts(),
      productAPI.getLowStock(),
    ])
      .then(([s, p, tp, sa, ls]) => {
        setSales(s.data);
        setPurchases(p.data);
        setTopProducts(tp.data);
        setStockAlerts(sa.data);
        setLowStockProducts(ls.data);
      })
      .catch(() => setError('Failed to load report data'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
      <CircularProgress size={48} />
    </Box>
  );

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

  // Pie chart data from top products
  const pieData = topProducts.slice(0, 6).map((p, i) => ({
    name: p.productName.length > 12 ? p.productName.slice(0, 12) + '…' : p.productName,
    value: Number(p.totalRevenue || 0),
  }));

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <BarChart color="primary" />
        <Typography variant="h5" fontWeight={700}>Reports & Analytics</Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {/* KPI Summary */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={6} sm={3}>
          <StatCard label="Sales This Month" value={fmt(sales?.totalSalesThisMonth)} color="#1e40af" />
        </Grid>
        <Grid item xs={6} sm={3}>
          <StatCard label="Sales Last Month" value={fmt(sales?.totalSalesLastMonth)} color="#7c3aed" />
        </Grid>
        <Grid item xs={6} sm={3}>
          <StatCard label="Purchases This Month" value={fmt(purchases?.totalPurchasesThisMonth)} color="#059669" />
        </Grid>
        <Grid item xs={6} sm={3}>
          <StatCard label="Low Stock Alerts" value={stockAlerts.length} color="#dc2626" />
        </Grid>
      </Grid>

      {/* Charts Row */}
      <Grid container spacing={3} mb={3}>
        {/* Monthly Sales Area Chart */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} mb={2}>Monthly Sales Revenue (Last 6 Months)</Typography>
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={sales?.monthlySales || []}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1e40af" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#1e40af" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f4f8" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 12 }} />
                  <Tooltip
                    formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Revenue']}
                    contentStyle={{ borderRadius: 8 }}
                  />
                  <Area
                    type="monotone" dataKey="amount" stroke="#1e40af"
                    strokeWidth={2.5} fill="url(#colorSales)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Revenue by Product (Pie) */}
        <Grid item xs={12} lg={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} mb={2}>Revenue by Product</Typography>
              {pieData.length === 0 ? (
                <Typography color="text.secondary" variant="body2">No sales data yet</Typography>
              ) : (
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={90}
                      dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}>
                      {pieData.map((_, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Top Products Bar Chart */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} mb={2}>Top Selling Products — Quantity Sold</Typography>
              <ResponsiveContainer width="100%" height={260}>
                <RBarChart data={topProducts.slice(0, 10)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f4f8" />
                  <XAxis dataKey="productName" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="totalQuantitySold" name="Qty Sold" fill="#1e40af" radius={[4, 4, 0, 0]} />
                </RBarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Top Products Table */}
      <Grid container spacing={3}>
        <Grid item xs={12} lg={7}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} mb={2}>Top Products Report</Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: '#f8fafc' }}>
                      {['#', 'Product', 'SKU', 'Qty Sold', 'Revenue'].map(h => (
                        <TableCell key={h} sx={{ fontWeight: 600, fontSize: '0.75rem', color: '#64748b' }}>{h}</TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {topProducts.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center" sx={{ color: 'text.secondary', py: 3 }}>
                          No sales data yet
                        </TableCell>
                      </TableRow>
                    ) : topProducts.map((p, i) => (
                      <TableRow key={p.sku} hover>
                        <TableCell sx={{ fontWeight: 700, color: '#64748b' }}>{i + 1}</TableCell>
                        <TableCell sx={{ fontWeight: 500 }}>{p.productName}</TableCell>
                        <TableCell><Chip label={p.sku} size="small" variant="outlined" /></TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{p.totalQuantitySold}</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: '#1e40af' }}>
                          {fmt(p.totalRevenue)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Low Stock Report */}
        <Grid item xs={12} lg={5}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" fontWeight={600}>Low Stock Report</Typography>
                <Chip label={`${stockAlerts.length} items`} color="error" size="small" />
              </Box>
              <TableContainer sx={{ maxHeight: 340 }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      {['Product', 'SKU', 'Stock', 'Reorder', 'Status'].map(h => (
                        <TableCell key={h} sx={{ fontWeight: 600, fontSize: '0.75rem', color: '#64748b', bgcolor: '#f8fafc' }}>{h}</TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {lowStockProducts.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center" sx={{ color: 'success.main', py: 3 }}>
                          ✓ All products adequately stocked
                        </TableCell>
                      </TableRow>
                    ) : lowStockProducts.map((p) => (
                      <TableRow key={p.id} hover>
                        <TableCell sx={{ fontWeight: 500, fontSize: '0.8rem' }}>{p.name}</TableCell>
                        <TableCell sx={{ fontSize: '0.75rem' }}>{p.sku}</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: p.currentStock === 0 ? 'error.main' : 'warning.main' }}>
                          {p.currentStock}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.8rem' }}>{p.reorderLevel}</TableCell>
                        <TableCell>
                          <Chip
                            label={p.currentStock === 0 ? 'Out of Stock' : 'Low'}
                            color={p.currentStock === 0 ? 'error' : 'warning'}
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Monthly Order Count Chart */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} mb={2}>Monthly Order Count (Last 6 Months)</Typography>
              <ResponsiveContainer width="100%" height={220}>
                <RBarChart data={sales?.monthlySales || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f4f8" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="orderCount" name="Orders" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                </RBarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
