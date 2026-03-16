import React, { useEffect, useState, useCallback } from 'react';
import {
  Box, Card, Button, Typography, TextField, Dialog, DialogTitle,
  DialogContent, DialogActions, Grid, IconButton, Tooltip,
  Alert, CircularProgress, InputAdornment, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, TablePagination, Avatar
} from '@mui/material';
import { Add, Edit, Delete, Search, People } from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { customerAPI } from '../services/api';

export default function Customers() {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { control, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: { name: '', email: '', phone: '', address: '', gstin: '' }
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await customerAPI.getAll({ page, size: 10, search: search || undefined });
      setData(res.data.content);
      setTotal(res.data.totalElements);
    } catch (e) { setError('Failed to load customers'); }
    finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { reset({ name: '', email: '', phone: '', address: '', gstin: '' }); setEditItem(null); setDialogOpen(true); };
  const openEdit = (item) => { reset(item); setEditItem(item); setDialogOpen(true); };

  const onSubmit = async (formData) => {
    try {
      if (editItem) await customerAPI.update(editItem.id, formData);
      else await customerAPI.create(formData);
      setSuccess(editItem ? 'Updated!' : 'Created!');
      setDialogOpen(false);
      load();
    } catch (e) { setError(e.response?.data?.message || 'Operation failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this customer?')) return;
    try { await customerAPI.delete(id); setSuccess('Deleted'); load(); }
    catch { setError('Delete failed'); }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <People color="primary" /><Typography variant="h5" fontWeight={700}>Customers</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={openCreate}>Add Customer</Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

      <Card>
        <Box sx={{ p: 2 }}>
          <TextField placeholder="Search customers..." value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            size="small" sx={{ width: 300 }}
            InputProps={{ startAdornment: <InputAdornment position="start"><Search /></InputAdornment> }}
          />
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f8fafc' }}>
                {['Customer', 'Email', 'Phone', 'GSTIN', 'Actions'].map(h => (
                  <TableCell key={h} sx={{ fontWeight: 600, fontSize: '0.8rem', color: '#64748b' }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} align="center"><CircularProgress size={24} /></TableCell></TableRow>
              ) : data.map((c) => (
                <TableRow key={c.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar sx={{ width: 32, height: 32, bgcolor: '#1e40af', fontSize: '0.875rem' }}>{c.name[0]}</Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>{c.name}</Typography>
                        <Typography variant="caption" color="text.secondary">{c.address}</Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>{c.email}</TableCell>
                  <TableCell>{c.phone}</TableCell>
                  <TableCell>{c.gstin || '—'}</TableCell>
                  <TableCell>
                    <Tooltip title="Edit"><IconButton size="small" onClick={() => openEdit(c)}><Edit fontSize="small" /></IconButton></Tooltip>
                    <Tooltip title="Delete"><IconButton size="small" color="error" onClick={() => handleDelete(c.id)}><Delete fontSize="small" /></IconButton></Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination component="div" count={total} page={page} rowsPerPage={10}
          onPageChange={(_, p) => setPage(p)} rowsPerPageOptions={[10]} />
      </Card>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editItem ? 'Edit Customer' : 'Add Customer'}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            {[
              { name: 'name', label: 'Full Name', required: true, sm: 12 },
              { name: 'email', label: 'Email', sm: 6 },
              { name: 'phone', label: 'Phone', sm: 6 },
              { name: 'address', label: 'Address', sm: 12, multiline: true, rows: 2 },
              { name: 'gstin', label: 'GSTIN (optional)', sm: 12 },
            ].map(({ name, label, required, sm, multiline, rows }) => (
              <Grid item xs={12} sm={sm} key={name}>
                <Controller name={name} control={control} render={({ field }) => (
                  <TextField {...field} label={label} fullWidth size="small"
                    required={required} multiline={multiline} rows={rows}
                    error={!!errors[name]} helperText={errors[name]?.message} />
                )} />
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit(onSubmit)}>{editItem ? 'Update' : 'Create'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
