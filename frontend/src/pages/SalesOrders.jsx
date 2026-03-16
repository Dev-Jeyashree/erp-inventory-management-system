import React, { useEffect, useState, useCallback } from 'react';
import {
  Box, Card, Button, Typography, Dialog, DialogTitle, DialogContent,
  DialogActions, Grid, TextField, Chip, IconButton, Tooltip, Alert,
  CircularProgress, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TablePagination, MenuItem, Select, FormControl,
  InputLabel, Autocomplete, Divider
} from '@mui/material';
import { Add, Visibility, ShoppingCart, Delete } from '@mui/icons-material';
import { salesOrderAPI, customerAPI, productAPI } from '../services/api';

const STATUS_COLORS = { PENDING: 'warning', APPROVED: 'info', DISPATCHED: 'success', CANCELLED: 'error' };

export default function SalesOrders() {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewOrder, setViewOrder] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form state
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [items, setItems] = useState([{ productId: null, product: null, quantity: 1, unitPrice: 0 }]);
  const [notes, setNotes] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await salesOrderAPI.getAll({ page, size: 10, status: statusFilter || undefined });
      setOrders(res.data.content);
      setTotal(res.data.totalElements);
    } catch { setError('Failed to load orders'); }
    finally { setLoading(false); }
  }, [page, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const openCreate = async () => {
    try {
      const [c, p] = await Promise.all([
        customerAPI.getAll({ size: 100 }),
        productAPI.getAll({ size: 100 })
      ]);
      setCustomers(c.data.content);
      setProducts(p.data.content);
      setSelectedCustomer(null);
      setItems([{ productId: null, product: null, quantity: 1, unitPrice: 0 }]);
      setNotes('');
      setDialogOpen(true);
    } catch { setError('Failed to load data'); }
  };

  const addItem = () => setItems([...items, { productId: null, product: null, quantity: 1, unitPrice: 0 }]);

  const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i));

  const updateItem = (i, field, value) => {
    const newItems = [...items];
    newItems[i] = { ...newItems[i], [field]: value };
    if (field === 'product' && value) {
      newItems[i].productId = value.id;
      newItems[i].unitPrice = value.unitPrice;
    }
    setItems(newItems);
  };

  const totalAmount = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice || 0), 0);

  const handleCreate = async () => {
    if (!selectedCustomer) return setError('Please select a customer');
    const validItems = items.filter(i => i.productId && i.quantity > 0);
    if (validItems.length === 0) return setError('Add at least one product');
    try {
      await salesOrderAPI.create({
        customerId: selectedCustomer.id,
        items: validItems.map(i => ({ productId: i.productId, quantity: i.quantity })),
        notes
      });
      setSuccess('Sales order created!');
      setDialogOpen(false);
      load();
    } catch (e) { setError(e.response?.data?.message || 'Failed to create order'); }
  };

  const updateStatus = async (id, status) => {
    try {
      await salesOrderAPI.updateStatus(id, status);
      setSuccess('Status updated!');
      load();
    } catch { setError('Failed to update status'); }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <ShoppingCart color="primary" /><Typography variant="h5" fontWeight={700}>Sales Orders</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={openCreate}>New Order</Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

      <Card>
        <Box sx={{ p: 2, display: 'flex', gap: 2 }}>
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>Filter by Status</InputLabel>
            <Select value={statusFilter} label="Filter by Status"
              onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}>
              <MenuItem value="">All</MenuItem>
              {['PENDING', 'APPROVED', 'DISPATCHED', 'CANCELLED'].map(s => (
                <MenuItem key={s} value={s}>{s}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f8fafc' }}>
                {['Order #', 'Customer', 'Date', 'Amount', 'Status', 'Actions'].map(h => (
                  <TableCell key={h} sx={{ fontWeight: 600, fontSize: '0.8rem', color: '#64748b' }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6} align="center"><CircularProgress size={24} /></TableCell></TableRow>
              ) : orders.map((o) => (
                <TableRow key={o.id} hover>
                  <TableCell sx={{ fontWeight: 600, color: '#1e40af' }}>{o.orderNumber}</TableCell>
                  <TableCell>{o.customerName}</TableCell>
                  <TableCell>{o.orderDate}</TableCell>
                  <TableCell>₹{Number(o.totalAmount || 0).toLocaleString('en-IN')}</TableCell>
                  <TableCell>
                    <Chip label={o.status} color={STATUS_COLORS[o.status] || 'default'} size="small" />
                  </TableCell>
                  <TableCell>
                    <Tooltip title="View"><IconButton size="small" onClick={() => setViewOrder(o)}><Visibility fontSize="small" /></IconButton></Tooltip>
                    {o.status === 'PENDING' && (
                      <Button size="small" color="success" onClick={() => updateStatus(o.id, 'APPROVED')}>Approve</Button>
                    )}
                    {o.status === 'APPROVED' && (
                      <Button size="small" color="info" onClick={() => updateStatus(o.id, 'DISPATCHED')}>Dispatch</Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination component="div" count={total} page={page} rowsPerPage={10}
          onPageChange={(_, p) => setPage(p)} rowsPerPageOptions={[10]} />
      </Card>

      {/* Create Order Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Create New Sales Order</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid item xs={12}>
              <Autocomplete
                options={customers} getOptionLabel={(o) => o.name}
                value={selectedCustomer} onChange={(_, v) => setSelectedCustomer(v)}
                renderInput={(params) => <TextField {...params} label="Select Customer" size="small" required />}
              />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle2" fontWeight={600} mb={1}>Order Items</Typography>
              {items.map((item, i) => (
                <Box key={i} sx={{ display: 'flex', gap: 1, mb: 1, alignItems: 'center' }}>
                  <Autocomplete sx={{ flex: 3 }} options={products}
                    getOptionLabel={(o) => `${o.name} (${o.sku})`}
                    value={item.product} onChange={(_, v) => updateItem(i, 'product', v)}
                    renderInput={(params) => <TextField {...params} label="Product" size="small" />}
                  />
                  <TextField label="Qty" type="number" size="small" sx={{ width: 80 }}
                    value={item.quantity} onChange={(e) => updateItem(i, 'quantity', +e.target.value)}
                    inputProps={{ min: 1 }}
                  />
                  <TextField label="Unit Price" size="small" sx={{ width: 110 }}
                    value={item.unitPrice} InputProps={{ readOnly: true }}
                  />
                  <Typography sx={{ width: 100, textAlign: 'right', fontWeight: 600 }}>
                    ₹{(item.quantity * item.unitPrice || 0).toLocaleString()}
                  </Typography>
                  <IconButton size="small" color="error" onClick={() => removeItem(i)} disabled={items.length === 1}>
                    <Delete fontSize="small" />
                  </IconButton>
                </Box>
              ))}
              <Button size="small" startIcon={<Add />} onClick={addItem}>Add Item</Button>
            </Grid>
            <Grid item xs={12}>
              <Divider />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                <Typography variant="h6" fontWeight={700}>
                  Total: ₹{totalAmount.toLocaleString('en-IN')}
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12}>
              <TextField label="Notes" fullWidth size="small" multiline rows={2} value={notes}
                onChange={(e) => setNotes(e.target.value)} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate}>Create Order</Button>
        </DialogActions>
      </Dialog>

      {/* View Order Dialog */}
      <Dialog open={!!viewOrder} onClose={() => setViewOrder(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Order: {viewOrder?.orderNumber}</DialogTitle>
        <DialogContent dividers>
          {viewOrder && (
            <Box>
              <Grid container spacing={1} mb={2}>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Customer</Typography>
                  <Typography fontWeight={600}>{viewOrder.customerName}</Typography></Grid>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Date</Typography>
                  <Typography>{viewOrder.orderDate}</Typography></Grid>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Status</Typography>
                  <Chip label={viewOrder.status} color={STATUS_COLORS[viewOrder.status]} size="small" sx={{ mt: 0.5 }} /></Grid>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Total</Typography>
                  <Typography fontWeight={700} color="primary">₹{Number(viewOrder.totalAmount).toLocaleString('en-IN')}</Typography></Grid>
              </Grid>
              <Divider sx={{ mb: 2 }} />
              <Typography variant="subtitle2" fontWeight={600} mb={1}>Items</Typography>
              {viewOrder.items?.map((item, i) => (
                <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5 }}>
                  <Typography variant="body2">{item.productName}</Typography>
                  <Typography variant="body2">x{item.quantity} × ₹{item.unitPrice} = <strong>₹{item.subtotal}</strong></Typography>
                </Box>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions><Button onClick={() => setViewOrder(null)}>Close</Button></DialogActions>
      </Dialog>
    </Box>
  );
}
