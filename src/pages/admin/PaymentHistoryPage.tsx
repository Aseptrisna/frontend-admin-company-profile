import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import type { Payment } from '../../types';
import { EyeIcon, DocumentArrowDownIcon, ClockIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';
import { paymentsService, invoicesService } from '../../services';
import { useAuth } from '../../contexts/AuthContext';

export default function PaymentHistoryPage() {
  const { user } = useAuth();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState<string | null>(null);

  useEffect(() => {
    loadPayments();
  }, [user?.companyId]);

  const loadPayments = async () => {
    if (!user?.companyId) return;
    
    try {
      setLoading(true);
      const data = await paymentsService.getAll({ companyId: user.companyId });
      setPayments(data.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ));
    } catch (error: any) {
      console.error('Error loading payments:', error);
      toast.error(error.response?.data?.message || 'Failed to load payment history');
    } finally {
      setLoading(false);
    }
  };

  const filteredPayments = payments.filter((p) => {
    if (filter === 'all') return true;
    return p.status === filter;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <Badge variant="warning">
            <ClockIcon className="w-4 h-4" />
            Pending
          </Badge>
        );
      case 'approved':
        return (
          <Badge variant="success">
            <CheckCircleIcon className="w-4 h-4" />
            Approved
          </Badge>
        );
      case 'rejected':
        return (
          <Badge variant="danger">
            <XCircleIcon className="w-4 h-4" />
            Rejected
          </Badge>
        );
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const handleViewDetails = (payment: Payment) => {
    setSelectedPayment(payment);
  };

  const handleDownloadInvoice = async (payment: Payment) => {
    if (!payment.invoiceId) {
      toast.error('Invoice not available');
      return;
    }
    try {
      const url = invoicesService.downloadInvoice(payment.invoiceId);
      window.open(url, '_blank');
      toast.success('Invoice opened in new tab');
    } catch (error: any) {
      console.error('Error downloading invoice:', error);
      toast.error('Failed to download invoice');
    }
  };

  const handleDownloadReceipt = async (payment: Payment) => {
    if (!payment.receiptId) {
      toast.error('Receipt not available');
      return;
    }
    try {
      setDownloading(payment.id);
      const url = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'}/receipts/${payment.receiptId}/download`;
      window.open(url, '_blank');
      toast.success('Receipt opened in new tab');
    } catch (error: any) {
      console.error('Error downloading receipt:', error);
      toast.error('Failed to download receipt');
    } finally {
      setDownloading(null);
    }
  };

  const totalPaid = payments
    .filter((p) => p.status === 'approved')
    .reduce((sum, p) => sum + p.amount, 0);

  const pendingAmount = payments
    .filter((p) => p.status === 'pending')
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <DashboardLayout>
      <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Payment History
        </h1>
        <p className="text-gray-600 mt-1">Track your subscription payments</p>
      </div>

      {/* Stats Cards */}
      {!loading && (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-gray-600 text-sm mb-1">Total Paid</div>
              <div className="text-2xl font-bold text-green-600">
                ${totalPaid.toLocaleString()}
              </div>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircleIcon className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-gray-600 text-sm mb-1">Pending Verification</div>
              <div className="text-2xl font-bold text-yellow-600">
                ${pendingAmount.toLocaleString()}
              </div>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
              <ClockIcon className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-gray-600 text-sm mb-1">Total Payments</div>
              <div className="text-2xl font-bold text-blue-600">{payments.length}</div>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <DocumentArrowDownIcon className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </Card>
      </div>
      )}

      {/* Filter Tabs */}
      <Card>
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading payment history...</p>
          </div>
        ) : (
          <>
        <div className="flex gap-2 border-b pb-4 mb-6">
          {[
            { key: 'all', label: 'All', count: payments.length },
            { key: 'pending', label: 'Pending', count: payments.filter(p => p.status === 'pending').length },
            { key: 'approved', label: 'Approved', count: payments.filter(p => p.status === 'approved').length },
            { key: 'rejected', label: 'Rejected', count: payments.filter(p => p.status === 'rejected').length },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key as any)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                filter === tab.key
                  ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        {/* Payments Table */}
        {filteredPayments.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Date</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Payment ID</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Amount</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Method</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredPayments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {new Date(payment.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-sm font-mono text-gray-900">
                      {payment.id.slice(0, 8)}...
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                      ${payment.amount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 capitalize">
                      {payment.paymentMethod.replace('_', ' ')}
                    </td>
                    <td className="px-4 py-3 text-sm">{getStatusBadge(payment.status)}</td>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleViewDetails(payment)}
                          className="text-blue-600 hover:text-blue-800"
                          title="View Details"
                        >
                          <EyeIcon className="w-5 h-5" />
                        </button>
                        {payment.invoiceId && (
                          <button
                            onClick={() => handleDownloadInvoice(payment)}
                            className="text-purple-600 hover:text-purple-800"
                            title="Download Invoice"
                          >
                            <DocumentArrowDownIcon className="w-5 h-5" />
                          </button>
                        )}
                        {payment.status === 'approved' && payment.receiptId && (
                          <button
                            onClick={() => handleDownloadReceipt(payment)}
                            className="text-green-600 hover:text-green-800 disabled:opacity-50"
                            title="Download Receipt"
                            disabled={downloading === payment.id}
                          >
                            {downloading === payment.id ? (
                              <div className="w-5 h-5 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <DocumentArrowDownIcon className="w-5 h-5" />
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">💳</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Payments Found</h3>
            <p className="text-gray-500 mb-4">
              {filter === 'all'
                ? "You haven't made any payments yet"
                : `No ${filter} payments found`}
            </p>
            <Button onClick={() => window.location.href = '/admin/payment'}>
              Make a Payment
            </Button>
          </div>
        )}
        </>
        )}
      </Card>

      {/* Payment Details Modal */}
      {selectedPayment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-bold">Payment Details</h2>
                  <p className="text-gray-600 mt-1">ID: {selectedPayment.id}</p>
                </div>
                <button
                  onClick={() => setSelectedPayment(null)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Status */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <span className="font-medium">Status:</span>
                {getStatusBadge(selectedPayment.status)}
              </div>

              {/* Payment Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-gray-600 mb-1">Amount</div>
                  <div className="font-semibold text-blue-600 text-xl">
                    ${selectedPayment.amount.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600 mb-1">Payment Method</div>
                  <div className="font-semibold capitalize">
                    {selectedPayment.paymentMethod.replace('_', ' ')}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600 mb-1">Submitted At</div>
                  <div className="font-semibold">
                    {new Date(selectedPayment.createdAt).toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600 mb-1">Updated At</div>
                  <div className="font-semibold">
                    {new Date(selectedPayment.updatedAt).toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Payment Proof */}
              <div>
                <div className="text-sm text-gray-600 mb-2">Payment Proof</div>
                <div className="border rounded-lg p-4 bg-gray-50">
                  <img
                    src={selectedPayment.paymentProof}
                    alt="Payment Proof"
                    className="max-w-full h-auto rounded"
                  />
                </div>
              </div>

              {/* Notes */}
              {selectedPayment.notes && (
                <div>
                  <div className="text-sm text-gray-600 mb-2">Notes</div>
                  <div className="p-4 bg-gray-50 rounded-lg text-gray-700">
                    {selectedPayment.notes}
                  </div>
                </div>
              )}

              {/* Approval Info */}
              {selectedPayment.status === 'approved' && selectedPayment.approvedBy && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-green-800 mb-2">
                    <CheckCircleIcon className="w-5 h-5" />
                    <span className="font-semibold">Payment Approved</span>
                  </div>
                  <div className="text-sm text-green-700">
                    Approved by: {selectedPayment.approvedBy}
                    {selectedPayment.approvedAt && (
                      <div>At: {new Date(selectedPayment.approvedAt).toLocaleString()}</div>
                    )}
                  </div>
                </div>
              )}

              {/* Rejection Info */}
              {selectedPayment.status === 'rejected' && selectedPayment.rejectionReason && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-red-800 mb-2">
                    <XCircleIcon className="w-5 h-5" />
                    <span className="font-semibold">Payment Rejected</span>
                  </div>
                  <div className="text-sm text-red-700">
                    Reason: {selectedPayment.rejectionReason}
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t flex gap-3">
              <Button
                variant="secondary"
                onClick={() => setSelectedPayment(null)}
                className="flex-1"
              >
                Close
              </Button>
              {selectedPayment.invoiceId && (
                <Button
                  onClick={() => handleDownloadInvoice(selectedPayment)}
                  variant="secondary"
                  className="flex-1"
                >
                  📄 Download Invoice
                </Button>
              )}
              {selectedPayment.status === 'approved' && selectedPayment.receiptId && (
                <Button
                  onClick={() => handleDownloadReceipt(selectedPayment)}
                  className="flex-1"
                  disabled={downloading === selectedPayment.id}
                >
                  {downloading === selectedPayment.id ? 'Downloading...' : '📄 Download Receipt'}
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
    </DashboardLayout>
  );
}
