import React, { useEffect, useState, useCallback } from 'react';
import {
  Box, Card, Button, Typography, Dialog, DialogTitle, DialogContent,
  DialogActions, Alert, CircularProgress, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, TablePagination, Chip, IconButton,
  Tooltip, MenuItem, Select, FormControl, InputLabel, Grid, Divider
} from '@mui/material';
import { Receipt, PictureAsPdf, CheckCircle, Add, Visibility } from '@mui/icons-material';
import { invoiceAPI, salesOrderAPI } from '../services/api';

const STATUS_COLORS = { UNPAID: 'warning', PAID: 'success', OVERDUE: 'error', CANCELLED: 'default' };

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [approvedOrders, setApprovedOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [viewInvoice, setViewInvoice] = useState(null);
  const [pdfLoading, setPdfLoading] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await invoiceAPI.getAll({ page, size: 10, status: statusFilter || undefined });
      setInvoices(res.data.content);
      setTotal(res.data.totalElements);
    } catch {
      setError('Failed to load invoices');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const openCreate = async () => {
    try {
      const res = await salesOrderAPI.getAll({ size: 100, status: 'APPROVED' });
      setApprovedOrders(res.data.content);
      setSelectedOrderId('');
      setCreateDialogOpen(true);
    } catch {
      setError('Failed to load approved orders');
    }
  };

  const handleCreate = async () => {
    if (!selectedOrderId) return setError('Please select a sales order');
    try {
      await invoiceAPI.createFromOrder(selectedOrderId);
      setSuccess('Invoice generated successfully!');
      setCreateDialogOpen(false);
      load();
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to generate invoice');
    }
  };

  const handleMarkPaid = async (id) => {
    try {
      await invoiceAPI.updateStatus(id, 'PAID');
      setSuccess('Invoice marked as Paid!');
      load();
    } catch {
      setError('Failed to update status');
    }
  };

  const handleDownloadPdf = async (inv) => {
    setPdfLoading(inv.id);
    try {
      const res = await invoiceAPI.downloadPdf(inv.id);
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${inv.invoiceNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      setSuccess('PDF downloaded!');
    } catch {
      setError('Failed to download PDF');
    } finally {
      setPdfLoading(null);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Receipt color="primary" />
          <Typography variant="h5" fontWeight={700}>Invoices</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={openCreate}>
          Generate Invoice
        </Button>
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
              {['UNPAID', 'PAID', 'OVERDUE', 'CANCELLED'].map(s => (
                <MenuItem key={s} value={s}>{s}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f8fafc' }}>
                {['Invoice #', 'Customer', 'Sales Order', 'Date', 'Due Date', 'Subtotal', 'Tax (GST)', 'Total Payable', 'Status', 'Actions'].map(h => (
                  <TableCell key={h} sx={{ fontWeight: 600, fontSize: '0.75rem', color: '#64748b' }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={10} align="center"><CircularProgress size={24} /></TableCell></TableRow>
              ) : invoices.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                    No invoices found
                  </TableCell>
                </TableRow>
              ) : invoices.map((inv) => (
                <TableRow key={inv.id} hover>
                  <TableCell sx={{ fontWeight: 600, color: '#1e40af' }}>{inv.invoiceNumber}</TableCell>
                  <TableCell>{inv.customerName}</TableCell>
                  <TableCell>
                    {inv.salesOrderNumber
                      ? <Chip label={inv.salesOrderNumber} size="small" variant="outlined" />
                      : '—'}
                  </TableCell>
                  <TableCell>{inv.invoiceDate}</TableCell>
                  <TableCell sx={{ color: inv.status === 'OVERDUE' ? 'error.main' : 'text.primary' }}>
                    {inv.dueDate}
                  </TableCell>
                  <TableCell>₹{Number(inv.subtotal || 0).toLocaleString('en-IN')}</TableCell>
                  <TableCell>₹{Number(inv.taxAmount || 0).toLocaleString('en-IN')} ({inv.taxRate}%)</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>
                    ₹{Number(inv.totalPayable || 0).toLocaleString('en-IN')}
                  </TableCell>
                  <TableCell>
                    <Chip label={inv.status} color={STATUS_COLORS[inv.status] || 'default'} size="small" />
                  </TableCell>
                  <TableCell>
                    <Tooltip title="View Details">
                      <IconButton size="small" onClick={() => setViewInvoice(inv)}>
                        <Visibility fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Download PDF">
                      <IconButton size="small" color="error"
                        onClick={() => handleDownloadPdf(inv)}
                        disabled={pdfLoading === inv.id}>
                        {pdfLoading === inv.id
                          ? <CircularProgress size={16} />
                          : <PictureAsPdf fontSize="small" />}
                      </IconButton>
                    </Tooltip>
                    {inv.status === 'UNPAID' && (
                      <Tooltip title="Mark as Paid">
                        <IconButton size="small" color="success" onClick={() => handleMarkPaid(inv.id)}>
                          <CheckCircle fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div" count={total} page={page} rowsPerPage={10}
          onPageChange={(_, p) => setPage(p)} rowsPerPageOptions={[10]}
        />
      </Card>

      {/* Generate Invoice Dialog */}
      <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Generate Invoice from Sales Order</DialogTitle>
        <DialogContent dividers sx={{ pt: 2 }}>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Select an approved sales order to auto-generate an invoice with GST calculation.
          </Typography>
          <FormControl fullWidth size="small">
            <InputLabel>Select Approved Sales Order</InputLabel>
            <Select value={selectedOrderId} label="Select Approved Sales Order"
              onChange={(e) => setSelectedOrderId(e.target.value)}>
              {approvedOrders.length === 0 ? (
                <MenuItem disabled>No approved orders available</MenuItem>
              ) : approvedOrders.map(order => (
                <MenuItem key={order.id} value={order.id}>
                  {order.orderNumber} — {order.customerName} — ₹{Number(order.totalAmount).toLocaleString('en-IN')}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Box sx={{ mt: 2, p: 1.5, bgcolor: '#eff6ff', borderRadius: 1.5, border: '1px solid #bfdbfe' }}>
            <Typography variant="caption" color="primary.dark">
              Invoice will include: 18% GST applied automatically · 30-day due date · Linked to sales order
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate}>Generate Invoice</Button>
        </DialogActions>
      </Dialog>

      {/* View Invoice Detail Dialog */}
      <Dialog open={!!viewInvoice} onClose={() => setViewInvoice(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          Invoice: {viewInvoice?.invoiceNumber}
          <Chip label={viewInvoice?.status} color={STATUS_COLORS[viewInvoice?.status]} size="small" />
        </DialogTitle>
        <DialogContent dividers>
          {viewInvoice && (
            <Box>
              <Grid container spacing={2} mb={2}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Customer</Typography>
                  <Typography fontWeight={600}>{viewInvoice.customerName}</Typography>
                  <Typography variant="body2" color="text.secondary">{viewInvoice.customerEmail}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Linked Sales Order</Typography>
                  <Typography fontWeight={500}>{viewInvoice.salesOrderNumber || '—'}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Invoice Date</Typography>
                  <Typography>{viewInvoice.invoiceDate}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Due Date</Typography>
                  <Typography>{viewInvoice.dueDate}</Typography>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {[
                  { label: 'Subtotal', value: viewInvoice.subtotal },
                  { label: `GST (${viewInvoice.taxRate}%)`, value: viewInvoice.taxAmount },
                ].map(({ label, value }) => (
                  <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography color="text.secondary">{label}</Typography>
                    <Typography>₹{Number(value).toLocaleString('en-IN')}</Typography>
                  </Box>
                ))}
                <Divider />
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography fontWeight={700} variant="h6">Total Payable</Typography>
                  <Typography fontWeight={700} variant="h6" color="primary">
                    ₹{Number(viewInvoice.totalPayable).toLocaleString('en-IN')}
                  </Typography>
                </Box>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setViewInvoice(null)}>Close</Button>
          <Button variant="outlined" color="error" startIcon={<PictureAsPdf />}
            onClick={() => handleDownloadPdf(viewInvoice)}>
            Download PDF
          </Button>
          {viewInvoice?.status === 'UNPAID' && (
            <Button variant="contained" color="success" startIcon={<CheckCircle />}
              onClick={() => { handleMarkPaid(viewInvoice.id); setViewInvoice(null); }}>
              Mark Paid
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
}
