import React, { useEffect, useState, useCallback } from 'react';
import {
  Box, Card, Button, Typography, Dialog, DialogTitle, DialogContent,
  DialogActions, Grid, TextField, Alert, CircularProgress,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TablePagination, Autocomplete, Divider, Chip
} from '@mui/material';
import { Add, FactCheck } from '@mui/icons-material';
import { grnAPI, purchaseOrderAPI, supplierAPI, productAPI } from '../services/api';

export default function GRN() {
  const [grns, setGrns] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedPO, setSelectedPO] = useState(null);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [receivedBy, setReceivedBy] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState([{ productId: null, product: null, quantityOrdered: 0, quantityReceived: 1, remarks: '' }]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await grnAPI.getAll({ page, size: 10 });
      setGrns(res.data.content);
      setTotal(res.data.totalElements);
    } catch { setError('Failed to load GRNs'); }
    finally { setLoading(false); }
  }, [page]);

  useEffect(() => { load(); }, [load]);

  const openCreate = async () => {
    try {
      const [po, s, p] = await Promise.all([
        purchaseOrderAPI.getAll({ size: 100, status: 'ORDERED' }),
        supplierAPI.getAll({ size: 100 }),
        productAPI.getAll({ size: 100 })
      ]);
      setPurchaseOrders(po.data.content);
      setSuppliers(s.data.content);
      setProducts(p.data.content);
      setSelectedPO(null); setSelectedSupplier(null);
      setReceivedBy(''); setNotes('');
      setItems([{ productId: null, product: null, quantityOrdered: 0, quantityReceived: 1, remarks: '' }]);
      setDialogOpen(true);
    } catch { setError('Failed to load data'); }
  };

  // Pre-fill items when PO is selected
  const handlePOSelect = (po) => {
    setSelectedPO(po);
    if (po && po.items) {
      setItems(po.items.map(item => ({
        productId: item.productId,
        product: { id: item.productId, name: item.productName, sku: item.sku },
        quantityOrdered: item.quantity,
        quantityReceived: item.quantity,
        remarks: ''
      })));
      setSelectedSupplier(null);
    }
  };

  const updateItem = (i, field, value) => {
    const newItems = [...items];
    newItems[i] = { ...newItems[i], [field]: value };
    if (field === 'product' && value) newItems[i].productId = value.id;
    setItems(newItems);
  };

  const handleCreate = async () => {
    const validItems = items.filter(i => i.productId && i.quantityReceived > 0);
    if (!validItems.length) return setError('Add at least one item with quantity');
    try {
      await grnAPI.create({
        purchaseOrderId: selectedPO?.id || null,
        supplierId: selectedPO ? null : selectedSupplier?.id,
        receivedBy, notes,
        items: validItems.map(i => ({
          productId: i.productId,
          quantityOrdered: i.quantityOrdered,
          quantityReceived: i.quantityReceived,
          remarks: i.remarks
        }))
      });
      setSuccess('GRN created and stock updated!');
      setDialogOpen(false); load();
    } catch (e) { setError(e.response?.data?.message || 'Failed to create GRN'); }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <FactCheck color="primary" /><Typography variant="h5" fontWeight={700}>Goods Receipt Notes (GRN)</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={openCreate}>New GRN</Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f8fafc' }}>
                {['GRN #', 'Supplier', 'Linked PO', 'Received Date', 'Received By', 'Items', 'Created'].map(h => (
                  <TableCell key={h} sx={{ fontWeight: 600, fontSize: '0.8rem', color: '#64748b' }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={7} align="center"><CircularProgress size={24} /></TableCell></TableRow>
              ) : grns.length === 0 ? (
                <TableRow><TableCell colSpan={7} align="center" sx={{ py: 4, color: 'text.secondary' }}>No GRNs yet</TableCell></TableRow>
              ) : grns.map((g) => (
                <TableRow key={g.id} hover>
                  <TableCell sx={{ fontWeight: 600, color: '#7c3aed' }}>{g.grnNumber}</TableCell>
                  <TableCell>{g.supplierName || '—'}</TableCell>
                  <TableCell>
                    {g.purchaseOrderNumber ? <Chip label={g.purchaseOrderNumber} size="small" variant="outlined" /> : '—'}
                  </TableCell>
                  <TableCell>{g.receivedDate}</TableCell>
                  <TableCell>{g.receivedBy || '—'}</TableCell>
                  <TableCell>
                    <Chip label={`${g.items?.length || 0} items`} size="small" color="primary" />
                  </TableCell>
                  <TableCell>{new Date(g.createdAt).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination component="div" count={total} page={page} rowsPerPage={10}
          onPageChange={(_, p) => setPage(p)} rowsPerPageOptions={[10]} />
      </Card>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Create New GRN</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid item xs={12} sm={6}>
              <Autocomplete options={purchaseOrders} getOptionLabel={(o) => `${o.orderNumber} - ${o.supplierName}`}
                value={selectedPO} onChange={(_, v) => handlePOSelect(v)}
                renderInput={(params) => <TextField {...params} label="Link to Purchase Order (optional)" size="small" />}
              />
            </Grid>
            {!selectedPO && (
              <Grid item xs={12} sm={6}>
                <Autocomplete options={suppliers} getOptionLabel={(o) => o.name}
                  value={selectedSupplier} onChange={(_, v) => setSelectedSupplier(v)}
                  renderInput={(params) => <TextField {...params} label="Supplier" size="small" />}
                />
              </Grid>
            )}
            <Grid item xs={12} sm={6}>
              <TextField label="Received By" fullWidth size="small" value={receivedBy}
                onChange={(e) => setReceivedBy(e.target.value)} />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle2" fontWeight={600} mb={1}>Received Items</Typography>
              {items.map((item, i) => (
                <Box key={i} sx={{ display: 'flex', gap: 1, mb: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                  <Autocomplete sx={{ flex: 2, minWidth: 200 }} options={products}
                    getOptionLabel={(o) => `${o.name} (${o.sku})`}
                    value={item.product} onChange={(_, v) => updateItem(i, 'product', v)}
                    renderInput={(params) => <TextField {...params} label="Product" size="small" />}
                  />
                  <TextField label="Ordered" type="number" size="small" sx={{ width: 80 }}
                    value={item.quantityOrdered} onChange={(e) => updateItem(i, 'quantityOrdered', +e.target.value)} />
                  <TextField label="Received *" type="number" size="small" sx={{ width: 90 }}
                    value={item.quantityReceived} onChange={(e) => updateItem(i, 'quantityReceived', +e.target.value)}
                    inputProps={{ min: 1 }} />
                  <TextField label="Remarks" size="small" sx={{ flex: 1, minWidth: 120 }}
                    value={item.remarks} onChange={(e) => updateItem(i, 'remarks', e.target.value)} />
                  {items.length > 1 && (
                    <Button size="small" color="error" onClick={() => setItems(items.filter((_, idx) => idx !== i))}>Remove</Button>
                  )}
                </Box>
              ))}
              <Button size="small" startIcon={<Add />}
                onClick={() => setItems([...items, { productId: null, product: null, quantityOrdered: 0, quantityReceived: 1, remarks: '' }])}>
                Add Item
              </Button>
            </Grid>
            <Grid item xs={12}>
              <TextField label="Notes" fullWidth size="small" multiline rows={2} value={notes}
                onChange={(e) => setNotes(e.target.value)} />
            </Grid>
          </Grid>
          <Box sx={{ mt: 2, p: 2, bgcolor: '#f0fdf4', borderRadius: 2, border: '1px solid #bbf7d0' }}>
            <Typography variant="body2" color="success.dark" fontWeight={600}>
              ✓ On submission, stock will be automatically updated for all received items.
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" color="success" onClick={handleCreate}>Submit GRN & Update Stock</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
