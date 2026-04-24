import React, { useState, useEffect } from 'react';
import { Badge } from 'src/components/ui/badge';
import { Card } from 'src/components/ui/card';
import { Button } from 'src/components/ui/button';
import { Icon } from '@iconify/react';
import { getAuditLogs } from 'src/lib/auditLogApi';
import type { AuditLog } from 'src/types/auditLog';

function AuditLogPage(): React.JSX.Element {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, per_page: 20, last_page: 1 });
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  const fetchLogs = async (page: number = 1) => {
    setIsLoading(true);
    try {
      const response = await getAuditLogs({ page });
      setLogs(response.data);
      setPagination({
        total: response.pagination.meta.total,
        per_page: response.pagination.meta.per_page,
        last_page: response.pagination.meta.last_page,
      });
      setCurrentPage(page);
    } catch (error) {
      console.error('Failed to fetch audit logs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs(1);
  }, []);

  const formatDate = (dateStr: string): string => {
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

  const getEventTypeColor = (eventType: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
    if (eventType.includes('deactivated') || eventType.includes('deleted')) return 'destructive';
    if (eventType.includes('created') || eventType.includes('assigned')) return 'default';
    if (eventType.includes('changed') || eventType.includes('performed')) return 'secondary';
    return 'outline';
  };

  const getEventTypeLabel = (eventType: string): string => {
    return eventType
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Audit Log</h1>
          <p className="text-muted-foreground mt-1">Log semua aktivitas pengguna dalam sistem</p>
        </div>
      </div>

      {/* Table */}
      <Card className="p-6 bg-white dark:bg-slate-800 border border-border dark:border-slate-700 overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="flex flex-col items-center gap-2">
              <Icon icon="solar:loading-1-bold" width={32} height={32} className="text-primary animate-spin" />
              <p className="text-muted-foreground">Loading...</p>
            </div>
          </div>
        ) : logs.length === 0 ? (
          <div className="flex justify-center py-12">
            <div className="flex flex-col items-center gap-2">
              <Icon icon="solar:list-linear" width={48} height={48} className="text-muted-foreground" />
              <p className="text-muted-foreground">Belum ada audit log</p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border dark:border-slate-600">
                <tr>
                  <th className="text-left font-semibold p-3 text-foreground">Event</th>
                  <th className="text-left font-semibold p-3 text-foreground">Actor</th>
                  <th className="text-left font-semibold p-3 text-foreground">Target</th>
                  <th className="text-left font-semibold p-3 text-foreground">IP Address</th>
                  <th className="text-left font-semibold p-3 text-foreground">Waktu</th>
                  <th className="text-center font-semibold p-3 text-foreground">Detail</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <React.Fragment key={log.id}>
                    <tr className="border-b border-border dark:border-slate-700 hover:bg-muted/50 dark:hover:bg-slate-700/50 transition-colors">
                      <td className="p-3">
                        <Badge variant={getEventTypeColor(log.event_type)}>
                          {getEventTypeLabel(log.event_type)}
                        </Badge>
                      </td>
                      <td className="p-3 text-muted-foreground">
                        <div className="text-sm font-medium">{log.actor_role}</div>
                        <div className="text-xs text-muted-foreground">{log.actor_id.substring(0, 8)}...</div>
                      </td>
                      <td className="p-3 text-muted-foreground">
                        <div className="text-sm font-medium">{log.target_type}</div>
                        <div className="text-xs text-muted-foreground">{log.target_id.substring(0, 8)}...</div>
                      </td>
                      <td className="p-3 text-muted-foreground text-xs font-mono">{log.ip_address}</td>
                      <td className="p-3 text-muted-foreground text-xs">{formatDate(log.created_at)}</td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => setExpandedLogId(expandedLogId === log.id ? null : log.id)}
                          className="p-1 hover:bg-muted rounded transition-colors"
                          title="Detail"
                        >
                          <Icon
                            icon={expandedLogId === log.id ? 'solar:alt-arrow-up-bold' : 'solar:alt-arrow-down-bold'}
                            width={18}
                            height={18}
                          />
                        </button>
                      </td>
                    </tr>

                    {/* Expanded detail row */}
                    {expandedLogId === log.id && (
                      <tr className="bg-muted/30 dark:bg-slate-700/30 border-b border-border dark:border-slate-700">
                        <td colSpan={6} className="p-4">
                          <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="text-xs font-semibold text-foreground/70">Log ID</label>
                                <p className="text-sm font-mono text-foreground break-all">{log.id}</p>
                              </div>
                              <div>
                                <label className="text-xs font-semibold text-foreground/70">Event Type</label>
                                <p className="text-sm text-foreground">{log.event_type}</p>
                              </div>
                              <div>
                                <label className="text-xs font-semibold text-foreground/70">Actor ID</label>
                                <p className="text-sm font-mono text-foreground break-all">{log.actor_id}</p>
                              </div>
                              <div>
                                <label className="text-xs font-semibold text-foreground/70">Actor Role</label>
                                <p className="text-sm text-foreground">{log.actor_role}</p>
                              </div>
                              <div>
                                <label className="text-xs font-semibold text-foreground/70">Target Type</label>
                                <p className="text-sm text-foreground">{log.target_type}</p>
                              </div>
                              <div>
                                <label className="text-xs font-semibold text-foreground/70">Target ID</label>
                                <p className="text-sm font-mono text-foreground break-all">{log.target_id}</p>
                              </div>
                            </div>
                            <div>
                              <label className="text-xs font-semibold text-foreground/70">User Agent</label>
                              <p className="text-sm text-foreground break-all bg-muted/50 p-2 rounded font-mono text-xs">
                                {log.user_agent}
                              </p>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="text-xs font-semibold text-foreground/70">IP Address</label>
                                <p className="text-sm font-mono text-foreground">{log.ip_address}</p>
                              </div>
                              <div>
                                <label className="text-xs font-semibold text-foreground/70">Created At</label>
                                <p className="text-sm text-foreground">{formatDate(log.created_at)}</p>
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
        {logs.length > 0 && (
          <div className="flex items-center justify-between border-t border-border dark:border-slate-700 p-4">
            <div className="text-sm text-muted-foreground">
              Menampilkan {(currentPage - 1) * pagination.per_page + 1}-{Math.min(currentPage * pagination.per_page, pagination.total)} dari {pagination.total} data
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchLogs(currentPage - 1)}
                disabled={currentPage === 1}
                className="rounded-md"
              >
                Sebelumnya
              </Button>
              <span className="text-sm font-medium">{currentPage} / {pagination.last_page}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchLogs(currentPage + 1)}
                disabled={currentPage === pagination.last_page}
                className="rounded-md"
              >
                Selanjutnya
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

export default AuditLogPage;
