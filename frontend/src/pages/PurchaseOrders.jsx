import React, { useEffect, useState, useCallback } from 'react';
import {
  Box, Card, Button, Typography, Dialog, DialogTitle, DialogContent,
  DialogActions, Grid, TextField, Chip, IconButton, Tooltip, Alert,
  CircularProgress, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TablePagination, MenuItem, Select, FormControl,
  InputLabel, Autocomplete, Divider
} from '@mui/material';
import { Add, Visibility, Assignment, Delete } from '@mui/icons-material';
import { purchaseOrderAPI, supplierAPI, productAPI } from '../services/api';

const STATUS_COLORS = { ORDERED: 'info', PARTIALLY_RECEIVED: 'warning', RECEIVED: 'success', CANCELLED: 'error' };

export default function PurchaseOrders() {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewOrder, setViewOrder] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [items, setItems] = useState([{ productId: null, product: null, quantity: 1, unitPrice: 0 }]);
  const [expectedDelivery, setExpectedDelivery] = useState('');
  const [notes, setNotes] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await purchaseOrderAPI.getAll({ page, size: 10, status: statusFilter || undefined });
      setOrders(res.data.content);
      setTotal(res.data.totalElements);
    } catch { setError('Failed to load orders'); }
    finally { setLoading(false); }
  }, [page, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const openCreate = async () => {
    try {
      const [s, p] = await Promise.all([
        supplierAPI.getAll({ size: 100 }),
        productAPI.getAll({ size: 100 })
      ]);
      setSuppliers(s.data.content);
      setProducts(p.data.content);
      setSelectedSupplier(null);
      setItems([{ productId: null, product: null, quantity: 1, unitPrice: 0 }]);
      setNotes(''); setExpectedDelivery('');
      setDialogOpen(true);
    } catch { setError('Failed to load data'); }
  };

  const updateItem = (i, field, value) => {
    const newItems = [...items];
    newItems[i] = { ...newItems[i], [field]: value };
    if (field === 'product' && value) { newItems[i].productId = value.id; newItems[i].unitPrice = value.unitPrice; }
    setItems(newItems);
  };

  const totalAmount = items.reduce((s, i) => s + (i.quantity * i.unitPrice || 0), 0);

  const handleCreate = async () => {
    if (!selectedSupplier) return setError('Select a supplier');
    const validItems = items.filter(i => i.productId && i.quantity > 0);
    if (!validItems.length) return setError('Add at least one item');
    try {
      await purchaseOrderAPI.create({
        supplierId: selectedSupplier.id,
        items: validItems.map(i => ({ productId: i.productId, quantity: i.quantity, unitPrice: i.unitPrice })),
        expectedDeliveryDate: expectedDelivery || null, notes
      });
      setSuccess('Purchase order created!');
      setDialogOpen(false); load();
    } catch (e) { setError(e.response?.data?.message || 'Failed'); }
  };

  const updateStatus = async (id, status) => {
    try { await purchaseOrderAPI.updateStatus(id, status); setSuccess('Updated!'); load(); }
    catch { setError('Failed'); }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Assignment color="primary" /><Typography variant="h5" fontWeight={700}>Purchase Orders</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={openCreate}>New PO</Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

      <Card>
        <Box sx={{ p: 2 }}>
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>Filter by Status</InputLabel>
            <Select value={statusFilter} label="Filter by Status"
              onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}>
              <MenuItem value="">All</MenuItem>
              {['ORDERED', 'PARTIALLY_RECEIVED', 'RECEIVED', 'CANCELLED'].map(s => (
                <MenuItem key={s} value={s}>{s}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f8fafc' }}>
                {['PO #', 'Supplier', 'Order Date', 'Expected Delivery', 'Amount', 'Status', 'Actions'].map(h => (
                  <TableCell key={h} sx={{ fontWeight: 600, fontSize: '0.8rem', color: '#64748b' }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={7} align="center"><CircularProgress size={24} /></TableCell></TableRow>
              ) : orders.map((o) => (
                <TableRow key={o.id} hover>
                  <TableCell sx={{ fontWeight: 600, color: '#059669' }}>{o.orderNumber}</TableCell>
                  <TableCell>{o.supplierName}</TableCell>
                  <TableCell>{o.orderDate}</TableCell>
                  <TableCell>{o.expectedDeliveryDate || '—'}</TableCell>
                  <TableCell>₹{Number(o.totalAmount || 0).toLocaleString('en-IN')}</TableCell>
                  <TableCell><Chip label={o.status} color={STATUS_COLORS[o.status] || 'default'} size="small" /></TableCell>
                  <TableCell>
                    <Tooltip title="View"><IconButton size="small" onClick={() => setViewOrder(o)}><Visibility fontSize="small" /></IconButton></Tooltip>
                    {o.status === 'ORDERED' && (
                      <Button size="small" color="success" onClick={() => updateStatus(o.id, 'RECEIVED')}>Mark Received</Button>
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

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Create Purchase Order</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid item xs={12} sm={6}>
              <Autocomplete options={suppliers} getOptionLabel={(o) => o.name}
                value={selectedSupplier} onChange={(_, v) => setSelectedSupplier(v)}
                renderInput={(params) => <TextField {...params} label="Supplier" size="small" required />}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Expected Delivery Date" type="date" fullWidth size="small"
                value={expectedDelivery} onChange={(e) => setExpectedDelivery(e.target.value)}
                InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle2" fontWeight={600} mb={1}>Items</Typography>
              {items.map((item, i) => (
                <Box key={i} sx={{ display: 'flex', gap: 1, mb: 1, alignItems: 'center' }}>
                  <Autocomplete sx={{ flex: 3 }} options={products}
                    getOptionLabel={(o) => `${o.name} (${o.sku})`}
                    value={item.product} onChange={(_, v) => updateItem(i, 'product', v)}
                    renderInput={(params) => <TextField {...params} label="Product" size="small" />}
                  />
                  <TextField label="Qty" type="number" size="small" sx={{ width: 80 }}
                    value={item.quantity} onChange={(e) => updateItem(i, 'quantity', +e.target.value)} inputProps={{ min: 1 }} />
                  <TextField label="Unit Price (₹)" type="number" size="small" sx={{ width: 120 }}
                    value={item.unitPrice} onChange={(e) => updateItem(i, 'unitPrice', +e.target.value)} />
                  <Typography sx={{ width: 100, textAlign: 'right', fontWeight: 600 }}>
                    ₹{(item.quantity * item.unitPrice || 0).toLocaleString()}
                  </Typography>
                  <IconButton size="small" color="error" onClick={() => setItems(items.filter((_, idx) => idx !== i))} disabled={items.length === 1}>
                    <Delete fontSize="small" />
                  </IconButton>
                </Box>
              ))}
              <Button size="small" onClick={() => setItems([...items, { productId: null, product: null, quantity: 1, unitPrice: 0 }])}>+ Add Item</Button>
            </Grid>
            <Grid item xs={12}>
              <Divider />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                <Typography variant="h6" fontWeight={700}>Total: ₹{totalAmount.toLocaleString()}</Typography>
              </Box>
            </Grid>
            <Grid item xs={12}>
              <TextField label="Notes" fullWidth size="small" multiline rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate}>Create PO</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={!!viewOrder} onClose={() => setViewOrder(null)} maxWidth="sm" fullWidth>
        <DialogTitle>PO: {viewOrder?.orderNumber}</DialogTitle>
        <DialogContent dividers>
          {viewOrder && (
            <Box>
              <Grid container spacing={1} mb={2}>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Supplier</Typography>
                  <Typography fontWeight={600}>{viewOrder.supplierName}</Typography></Grid>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Status</Typography>
                  <Chip label={viewOrder.status} color={STATUS_COLORS[viewOrder.status]} size="small" sx={{ mt: 0.5, display: 'block' }} /></Grid>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Order Date</Typography>
                  <Typography>{viewOrder.orderDate}</Typography></Grid>
                <Grid item xs={6}><Typography variant="caption" color="text.secondary">Expected Delivery</Typography>
                  <Typography>{viewOrder.expectedDeliveryDate || '—'}</Typography></Grid>
              </Grid>
              <Divider sx={{ mb: 1 }} />
              {viewOrder.items?.map((item, i) => (
                <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5 }}>
                  <Typography variant="body2">{item.productName} x{item.quantity}</Typography>
                  <Typography variant="body2" fontWeight={600}>₹{item.subtotal}</Typography>
                </Box>
              ))}
              <Divider sx={{ mt: 1, mb: 1 }} />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Typography fontWeight={700}>Total: ₹{Number(viewOrder.totalAmount).toLocaleString()}</Typography>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions><Button onClick={() => setViewOrder(null)}>Close</Button></DialogActions>
      </Dialog>
    </Box>
  );
}
