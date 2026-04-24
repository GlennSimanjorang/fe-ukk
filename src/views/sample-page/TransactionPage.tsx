import React, { useState, useEffect } from 'react';
import { Badge } from 'src/components/ui/badge';
import { Card } from 'src/components/ui/card';
import { Button } from 'src/components/ui/button';
import { Icon } from '@iconify/react';
import { usePermission } from 'src/hooks/usePermission';
import { useCashierInbox } from 'src/hooks/useCashierInbox';
import { getTransactions } from 'src/lib/transactionApi';
import type { Transaction } from 'src/types/transaction';
import { CashierPaymentModal } from 'src/components/shared/CashierPaymentModal';

function TransactionPage(): React.JSX.Element {
  const { hasPermission } = usePermission();
  const cashierEnabled = hasPermission('cashier.ability');
  const cashierInbox = useCashierInbox(cashierEnabled);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, per_page: 20, last_page: 1 });
  const [expandedTransactionId, setExpandedTransactionId] = useState<string | null>(null);

  const fetchTransactions = async (page: number = 1) => {
    setIsLoading(true);
    try {
      const response = await getTransactions({ page });
      setTransactions(response.data);
      setPagination({
        total: response.pagination.meta.total,
        per_page: response.pagination.meta.per_page,
        last_page: response.pagination.meta.last_page,
      });
      setCurrentPage(page);
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions(1);
  }, []);

  const formatDate = (dateStr: string | null): string => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const getStatusColor = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
    switch (status) {
      case 'paid':
        return 'default';
      case 'exited':
        return 'secondary';
      case 'cancelled':
        return 'destructive';
      case 'open':
        return 'outline';
      case 'awaiting_payment':
        return 'secondary';
      case 'overridden':
        return 'outline';
      default:
        return 'outline';
    }
  };

  const getStatusLabel = (status: string): string => {
    const labels: Record<string, string> = {
      open: 'Buka',
      exited: 'Keluar',
      paid: 'Terbayar',
      cancelled: 'Dibatalkan',
      awaiting_payment: 'Menunggu Pembayaran',
      overridden: 'Override',
    };
    return labels[status] || status;
  };

  const getEntryMethodIcon = (method: string): string => {
    switch (method) {
      case 'rfid':
        return 'solar:card-linear';
      case 'qr':
        return 'solar:qr-code-linear';
      case 'override':
        return 'solar:shield-linear';
      default:
        return 'solar:info-circle-linear';
    }
  };

  const formatCurrency = (amount: number | null): string => {
    if (amount === null) return '-';
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(amount);
  };

  const getDuration = (entryAt: string | null, exitAt: string | null): string => {
    if (!entryAt || !exitAt) return '-';
    const entry = new Date(entryAt).getTime();
    const exit = new Date(exitAt).getTime();
    const diffMs = exit - entry;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${diffHours}h ${diffMins}m`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Transaksi</h1>
          <p className="text-muted-foreground mt-1">Riwayat transaksi parkir</p>
        </div>
      </div>

      {cashierEnabled && (
        <Card className="border border-amber-300/30 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-900/40">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">Cashier Inbox</p>
              <p className="text-sm text-amber-900/70 dark:text-amber-100/70">
                SSE: {cashierInbox.connectionState} · Pending: {cashierInbox.pendingRequests.length}
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => void cashierInbox.refreshPending()}>
                Refresh Queue
              </Button>
              <Button
                size="sm"
                onClick={() => cashierInbox.activeRequest && void cashierInbox.openRequest(cashierInbox.activeRequest.transaction_id)}
                disabled={!cashierInbox.activeRequest}
              >
                Buka Request Aktif
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Table */}
      <Card className="p-6 bg-white dark:bg-slate-800 border border-border dark:border-slate-700 overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="flex flex-col items-center gap-2">
              <Icon icon="solar:loading-1-bold" width={32} height={32} className="text-primary animate-spin" />
              <p className="text-muted-foreground">Loading...</p>
            </div>
          </div>
        ) : transactions.length === 0 ? (
          <div className="flex justify-center py-12">
            <div className="flex flex-col items-center gap-2">
              <Icon icon="solar:list-linear" width={48} height={48} className="text-muted-foreground" />
              <p className="text-muted-foreground">Belum ada transaksi</p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border dark:border-slate-600">
                <tr>
                  <th className="text-left font-semibold p-3 text-foreground">Kode Transaksi</th>
                  <th className="text-left font-semibold p-3 text-foreground">Status</th>
                  <th className="text-left font-semibold p-3 text-foreground">Masuk</th>
                  <th className="text-left font-semibold p-3 text-foreground">Keluar</th>
                  <th className="text-left font-semibold p-3 text-foreground">Durasi</th>
                  <th className="text-right font-semibold p-3 text-foreground">Tarif</th>
                  <th className="text-center font-semibold p-3 text-foreground">Detail</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((transaction) => (
                  <React.Fragment key={transaction.id}>
                    <tr className="border-b border-border dark:border-slate-700 hover:bg-muted/50 dark:hover:bg-slate-700/50 transition-colors">
                      <td className="p-3 font-mono text-sm font-medium text-foreground">
                        {transaction.transaction_code}
                      </td>
                      <td className="p-3">
                        <Badge variant={getStatusColor(transaction.status)}>
                          {getStatusLabel(transaction.status)}
                        </Badge>
                      </td>
                      <td className="p-3 text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Icon icon={getEntryMethodIcon(transaction.entry_method)} width={16} height={16} />
                          <span className="text-xs">{formatDate(transaction.entry_at)}</span>
                        </div>
                      </td>
                      <td className="p-3 text-muted-foreground">
                        {transaction.exit_at ? (
                          <div className="flex items-center gap-2">
                            <Icon
                              icon={getEntryMethodIcon(transaction.exit_method || 'override')}
                              width={16}
                              height={16}
                            />
                            <span className="text-xs">{formatDate(transaction.exit_at)}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">-</span>
                        )}
                      </td>
                      <td className="p-3 text-muted-foreground text-xs font-medium">
                        {getDuration(transaction.entry_at, transaction.exit_at)}
                      </td>
                      <td className="p-3 text-right font-medium text-foreground">
                        {formatCurrency(transaction.calculated_fee)}
                      </td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {cashierEnabled && transaction.status === 'awaiting_payment' && (
                            <Button size="sm" variant="outline" onClick={() => void cashierInbox.openRequest(transaction.id)}>
                              Bayar Tunai
                            </Button>
                          )}
                          <button
                            onClick={() => setExpandedTransactionId(expandedTransactionId === transaction.id ? null : transaction.id)}
                            className="p-1 hover:bg-muted rounded transition-colors"
                            title="Detail"
                          >
                            <Icon
                              icon={expandedTransactionId === transaction.id ? 'solar:alt-arrow-up-bold' : 'solar:alt-arrow-down-bold'}
                              width={18}
                              height={18}
                            />
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* Expanded detail row */}
                    {expandedTransactionId === transaction.id && (
                      <tr className="bg-muted/30 dark:bg-slate-700/30 border-b border-border dark:border-slate-700">
                        <td colSpan={7} className="p-4">
                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="text-xs font-semibold text-foreground/70">Transaction ID</label>
                                <p className="text-sm font-mono text-foreground break-all">{transaction.id}</p>
                              </div>
                              <div>
                                <label className="text-xs font-semibold text-foreground/70">Transaction Code</label>
                                <p className="text-sm font-mono text-foreground">{transaction.transaction_code}</p>
                              </div>
                              <div>
                                <label className="text-xs font-semibold text-foreground/70">Zone ID</label>
                                <p className="text-sm font-mono text-foreground break-all">{transaction.zone_id.substring(0, 16)}...</p>
                              </div>
                              <div>
                                <label className="text-xs font-semibold text-foreground/70">Vehicle ID</label>
                                <p className="text-sm font-mono text-foreground break-all">
                                  {transaction.vehicle_id ? transaction.vehicle_id.substring(0, 16) + '...' : '-'}
                                </p>
                              </div>
                            </div>

                            <div className="border-t border-border dark:border-slate-600 pt-4">
                              <h4 className="text-sm font-semibold text-foreground mb-3">Detail Masuk (Entry)</h4>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="text-xs font-semibold text-foreground/70">Gate ID</label>
                                  <p className="text-sm font-mono text-foreground break-all">
                                    {transaction.entry_gate_id.substring(0, 16)}...
                                  </p>
                                </div>
                                <div>
                                  <label className="text-xs font-semibold text-foreground/70">Method</label>
                                  <p className="text-sm text-foreground">{transaction.entry_method}</p>
                                </div>
                                <div>
                                  <label className="text-xs font-semibold text-foreground/70">Entry At</label>
                                  <p className="text-sm text-foreground">{formatDate(transaction.entry_at)}</p>
                                </div>
                                {transaction.rfid_card_id && (
                                  <div>
                                    <label className="text-xs font-semibold text-foreground/70">RFID Card ID</label>
                                    <p className="text-sm font-mono text-foreground break-all">
                                      {transaction.rfid_card_id.substring(0, 16)}...
                                    </p>
                                  </div>
                                )}
                                {transaction.entry_qr_code && (
                                  <div>
                                    <label className="text-xs font-semibold text-foreground/70">QR Code</label>
                                    <p className="text-sm font-mono text-foreground break-all">
                                      {transaction.entry_qr_code.substring(0, 16)}...
                                    </p>
                                  </div>
                                )}
                                {transaction.plate_number && (
                                  <div>
                                    <label className="text-xs font-semibold text-foreground/70">Plate Number</label>
                                    <p className="text-sm font-mono text-foreground break-all">
                                      {transaction.plate_number}
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>

                            {transaction.ocr && transaction.ocr.length > 0 && (
                              <div className="border-t border-border dark:border-slate-600 pt-4">
                                <h4 className="text-sm font-semibold text-foreground mb-3">OCR Detection</h4>
                                <div className="space-y-3">
                                  {transaction.ocr.map((ocrItem, idx) => (
                                    <div key={idx} className="bg-muted/50 dark:bg-slate-700/50 p-3 rounded border border-border dark:border-slate-600">
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <label className="text-xs font-semibold text-foreground/70">Photo Type</label>
                                          <p className="text-sm text-foreground capitalize">{ocrItem.photo_type}</p>
                                        </div>
                                        <div>
                                          <label className="text-xs font-semibold text-foreground/70">Match Status</label>
                                          <Badge variant={ocrItem.is_match ? 'default' : 'destructive'}>
                                            {ocrItem.is_match ? 'Match' : 'Mismatch'}
                                          </Badge>
                                        </div>
                                        <div>
                                          <label className="text-xs font-semibold text-foreground/70">OCR Detected</label>
                                          <p className="text-sm font-mono text-foreground">{ocrItem.ocr_detected_plate}</p>
                                        </div>
                                        <div>
                                          <label className="text-xs font-semibold text-foreground/70">Actual Plate</label>
                                          <p className="text-sm font-mono text-foreground">{ocrItem.actual_plate}</p>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {transaction.exit_at && (
                              <div className="border-t border-border dark:border-slate-600 pt-4">
                                <h4 className="text-sm font-semibold text-foreground mb-3">Detail Keluar (Exit)</h4>
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <label className="text-xs font-semibold text-foreground/70">Gate ID</label>
                                    <p className="text-sm font-mono text-foreground break-all">
                                      {transaction.exit_gate_id ? transaction.exit_gate_id.substring(0, 16) + '...' : '-'}
                                    </p>
                                  </div>
                                  <div>
                                    <label className="text-xs font-semibold text-foreground/70">Method</label>
                                    <p className="text-sm text-foreground">{transaction.exit_method || '-'}</p>
                                  </div>
                                  <div>
                                    <label className="text-xs font-semibold text-foreground/70">Exit At</label>
                                    <p className="text-sm text-foreground">{formatDate(transaction.exit_at)}</p>
                                  </div>
                                  <div>
                                    <label className="text-xs font-semibold text-foreground/70">Duration</label>
                                    <p className="text-sm text-foreground font-medium">
                                      {getDuration(transaction.entry_at, transaction.exit_at)}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            )}

                            <div className="border-t border-border dark:border-slate-600 pt-4">
                              <h4 className="text-sm font-semibold text-foreground mb-3">Detail Pembayaran (Billing)</h4>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="text-xs font-semibold text-foreground/70">Calculated Fee</label>
                                  <p className="text-sm font-medium text-foreground">
                                    {formatCurrency(transaction.calculated_fee)}
                                  </p>
                                </div>
                                <div>
                                  <label className="text-xs font-semibold text-foreground/70">Status</label>
                                  <p className="text-sm text-foreground">{getStatusLabel(transaction.status)}</p>
                                </div>
                                <div>
                                  <label className="text-xs font-semibold text-foreground/70">Receipt Printed</label>
                                  <p className="text-sm text-foreground">{transaction.receipt_printed ? 'Ya' : 'Tidak'}</p>
                                </div>
                                {transaction.fee_config_id && (
                                  <div>
                                    <label className="text-xs font-semibold text-foreground/70">Fee Config ID</label>
                                    <p className="text-sm font-mono text-foreground break-all">
                                      {transaction.fee_config_id.substring(0, 16)}...
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="border-t border-border dark:border-slate-600 pt-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="text-xs font-semibold text-foreground/70">Created At</label>
                                  <p className="text-sm text-foreground">{formatDate(transaction.created_at)}</p>
                                </div>
                                <div>
                                  <label className="text-xs font-semibold text-foreground/70">Updated At</label>
                                  <p className="text-sm text-foreground">{formatDate(transaction.updated_at)}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {transactions.length > 0 && (
          <div className="flex items-center justify-between border-t border-border dark:border-slate-700 p-4">
            <div className="text-sm text-muted-foreground">
              Menampilkan {(currentPage - 1) * pagination.per_page + 1}-{Math.min(currentPage * pagination.per_page, pagination.total)} dari {pagination.total} transaksi
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchTransactions(currentPage - 1)}
                disabled={currentPage === 1}
                className="rounded-md"
              >
                Sebelumnya
              </Button>
              <span className="text-sm font-medium">{currentPage} / {pagination.last_page}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchTransactions(currentPage + 1)}
                disabled={currentPage === pagination.last_page}
                className="rounded-md"
              >
                Selanjutnya
              </Button>
            </div>
          </div>
        )}
      </Card>

      {cashierEnabled && (
        <CashierPaymentModal
          open={cashierInbox.activeRequest !== null}
          onOpenChange={(open) => {
            if (!open) {
              cashierInbox.closeRequest();
            }
          }}
          request={cashierInbox.activeRequest}
          transaction={cashierInbox.activeTransaction}
          connectionState={cashierInbox.connectionState}
          cashTendered={cashierInbox.cashTendered}
          onCashTenderedChange={cashierInbox.setCashTendered}
          onSubmit={() => void cashierInbox.submitCashPayment()}
          onCancel={() => void cashierInbox.cancelCashPayment()}
          isDetailLoading={cashierInbox.isDetailLoading}
          isSubmitting={cashierInbox.isSubmitting}
          isLocked={cashierInbox.isLocked}
          errorMessage={cashierInbox.errorMessage}
        />
      )}
    </div>
  );
}

export default TransactionPage;
