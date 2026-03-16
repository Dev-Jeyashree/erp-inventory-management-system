import React, { useEffect, useState, useCallback } from 'react';
import {
  Box, Card, Button, Typography, TextField, Dialog, DialogTitle,
  DialogContent, DialogActions, Grid, Chip, IconButton, Tooltip,
  Alert, CircularProgress, InputAdornment, MenuItem, Select,
  FormControl, InputLabel, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TablePagination, Paper
} from '@mui/material';
import { Add, Edit, Delete, Search, Inventory } from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { productAPI } from '../services/api';

const schema = yup.object({
  name: yup.string().required('Name is required'),
  sku: yup.string().required('SKU is required'),
  unitPrice: yup.number().positive('Must be positive').required('Unit price required'),
  currentStock: yup.number().min(0).integer(),
  reorderLevel: yup.number().min(0).integer(),
  category: yup.string(),
  unit: yup.string(),
  description: yup.string(),
});

export default function Products() {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { control, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { name: '', sku: '', unitPrice: '', currentStock: 0, reorderLevel: 10, category: '', unit: '', description: '' }
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await productAPI.getAll({ page, size: rowsPerPage, search: search || undefined });
      setProducts(res.data.content);
      setTotal(res.data.totalElements);
    } catch (e) {
      setError('Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, search]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => {
    reset({ name: '', sku: '', unitPrice: '', currentStock: 0, reorderLevel: 10, category: '', unit: '', description: '' });
    setEditItem(null);
    setDialogOpen(true);
  };

  const openEdit = (item) => {
    reset(item);
    setEditItem(item);
    setDialogOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      if (editItem) {
        await productAPI.update(editItem.id, data);
        setSuccess('Product updated successfully');
      } else {
        await productAPI.create(data);
        setSuccess('Product created successfully');
      }
      setDialogOpen(false);
      load();
    } catch (e) {
      setError(e.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await productAPI.delete(id);
      setSuccess('Product deleted');
      load();
    } catch (e) {
      setError('Delete failed');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Inventory color="primary" />
          <Typography variant="h5" fontWeight={700}>Products</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={openCreate}>
          Add Product
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

      <Card>
        <Box sx={{ p: 2, borderBottom: '1px solid #e2e8f0' }}>
          <TextField
            placeholder="Search by name or SKU..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            size="small" sx={{ width: 320 }}
            InputProps={{ startAdornment: <InputAdornment position="start"><Search /></InputAdornment> }}
          />
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f8fafc' }}>
                {['Name', 'SKU', 'Category', 'Unit Price', 'Stock', 'Reorder Level', 'Status', 'Actions'].map(h => (
                  <TableCell key={h} sx={{ fontWeight: 600, fontSize: '0.8rem', color: '#64748b' }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={8} align="center"><CircularProgress size={24} /></TableCell></TableRow>
              ) : products.length === 0 ? (
                <TableRow><TableCell colSpan={8} align="center" sx={{ color: 'text.secondary', py: 4 }}>No products found</TableCell></TableRow>
              ) : products.map((p) => (
                <TableRow key={p.id} hover>
                  <TableCell sx={{ fontWeight: 500 }}>{p.name}</TableCell>
                  <TableCell><Chip label={p.sku} size="small" variant="outlined" /></TableCell>
                  <TableCell>{p.category || '—'}</TableCell>
                  <TableCell>₹{Number(p.unitPrice).toLocaleString('en-IN')}</TableCell>
                  <TableCell>
                    <Typography fontWeight={600} color={p.currentStock <= p.reorderLevel ? 'error.main' : 'text.primary'}>
                      {p.currentStock} {p.unit || ''}
                    </Typography>
                  </TableCell>
                  <TableCell>{p.reorderLevel}</TableCell>
                  <TableCell>
                    <Chip
                      label={p.currentStock <= 0 ? 'Out of Stock' : p.currentStock <= p.reorderLevel ? 'Low Stock' : 'In Stock'}
                      color={p.currentStock <= 0 ? 'error' : p.currentStock <= p.reorderLevel ? 'warning' : 'success'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Tooltip title="Edit"><IconButton size="small" onClick={() => openEdit(p)}><Edit fontSize="small" /></IconButton></Tooltip>
                    <Tooltip title="Delete"><IconButton size="small" color="error" onClick={() => handleDelete(p.id)}><Delete fontSize="small" /></IconButton></Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div" count={total} page={page} rowsPerPage={rowsPerPage}
          onPageChange={(_, p) => setPage(p)}
          onRowsPerPageChange={(e) => { setRowsPerPage(+e.target.value); setPage(0); }}
        />
      </Card>

      {/* Create / Edit Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editItem ? 'Edit Product' : 'Add New Product'}</DialogTitle>
        <DialogContent dividers>
          <Box component="form" sx={{ pt: 1 }}>
            <Grid container spacing={2}>
              {[
                { name: 'name', label: 'Product Name', required: true },
                { name: 'sku', label: 'SKU', required: true },
                { name: 'category', label: 'Category' },
                { name: 'unit', label: 'Unit (e.g. pcs, kg)' },
              ].map(({ name, label, required }) => (
                <Grid item xs={12} sm={6} key={name}>
                  <Controller name={name} control={control} render={({ field }) => (
                    <TextField {...field} label={label} fullWidth size="small"
                      required={required} error={!!errors[name]}
                      helperText={errors[name]?.message} />
                  )} />
                </Grid>
              ))}
              <Grid item xs={12} sm={4}>
                <Controller name="unitPrice" control={control} render={({ field }) => (
                  <TextField {...field} label="Unit Price (₹)" fullWidth size="small" type="number"
                    required error={!!errors.unitPrice} helperText={errors.unitPrice?.message} />
                )} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <Controller name="currentStock" control={control} render={({ field }) => (
                  <TextField {...field} label="Current Stock" fullWidth size="small" type="number" />
                )} />
              </Grid>
              <Grid item xs={12} sm={4}>
                <Controller name="reorderLevel" control={control} render={({ field }) => (
                  <TextField {...field} label="Reorder Level" fullWidth size="small" type="number" />
                )} />
              </Grid>
              <Grid item xs={12}>
                <Controller name="description" control={control} render={({ field }) => (
                  <TextField {...field} label="Description" fullWidth size="small" multiline rows={2} />
                )} />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit(onSubmit)}>
            {editItem ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
