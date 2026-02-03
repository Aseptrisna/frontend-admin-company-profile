import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, Badge, Modal, Input } from '../../components/common';
import { paymentsService, invoicesService } from '../../services';
import type { Payment, Invoice } from '../../types';
import { toast } from 'react-toastify';

export const PaymentHistoryPage: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showProofModal, setShowProofModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [verificationWarnings, setVerificationWarnings] = useState<string[]>([]);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      setIsLoading(true);
      const data = await paymentsService.getAll();
      setPayments((data as any).data || []);
    } catch (error) {
      console.error('Error fetching payments:', error);
      toast.error('Failed to load payments');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredPayments = payments.filter(payment => {
    const matchesSearch = payment.companyId?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || payment.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleVerifyPayment = async (paymentId: string) => {
    try {
      setVerifying(true);
      const result: any = await paymentsService.verifyPayment(paymentId);
      
      if (result.warnings && result.warnings.length > 0) {
        setVerificationWarnings(result.warnings);
        toast.warning('Payment has verification warnings. Please review before approving.');
      } else {
        setVerificationWarnings([]);
        toast.success('Payment verification passed!');
      }
    } catch (error: any) {
      console.error('Error verifying payment:', error);
      toast.error(error.response?.data?.message || 'Failed to verify payment');
    } finally {
      setVerifying(false);
    }
  };

  const handleApprovePayment = async (paymentId: string) => {
    if (!confirm('Approve this payment?')) return;
    
    try {
      await paymentsService.approve(paymentId);
      toast.success('Payment approved successfully!');
      setVerificationWarnings([]);
      fetchPayments();
    } catch (error) {
      console.error('Error approving payment:', error);
      toast.error('Failed to approve payment');
    }
  };

  const handleRejectPayment = async (paymentId: string) => {
    const reason = prompt('Reason for rejection:');
    if (!reason) return;
    
    try {
      await paymentsService.reject(paymentId, { reason });
      toast.success('Payment rejected!');
      setVerificationWarnings([]);
      fetchPayments();
    } catch (error) {
      console.error('Error rejecting payment:', error);
      toast.error('Failed to reject payment');
    }
  };

  const loadInvoiceForPayment = async (paymentId: string) => {
    try {
      const invoice = await invoicesService.getByPayment(paymentId);
      setSelectedInvoice(invoice);
    } catch (error) {
      console.error('Error loading invoice:', error);
      setSelectedInvoice(null);
    }
  };

  const getStatusBadge = (status: Payment['status']) => {
    switch (status) {
      case 'approved':
        return <Badge variant="success">Approved</Badge>;
      case 'pending':
        return <Badge variant="warning">Pending</Badge>;
      case 'rejected':
        return <Badge variant="danger">Rejected</Badge>;
      default:
        return <Badge variant="default">{status}</Badge>;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const totalRevenue = payments
    .filter(p => p.status === 'approved')
    .reduce((sum, p) => sum + p.amount, 0);

  const pendingPayments = payments.filter(p => p.status === 'pending').length;
  const approvedPayments = payments.filter(p => p.status === 'approved').length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {formatCurrency(totalRevenue)}
                </p>
                <p className="text-sm text-green-600 mt-1">{approvedPayments} approved</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">💰</span>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Verification</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{pendingPayments}</p>
                <p className="text-sm text-yellow-600 mt-1">Needs action</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">⏳</span>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Payments</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{payments.length}</p>
                <p className="text-sm text-blue-600 mt-1">All time</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">📊</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search by company name or transaction ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                icon={
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                }
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </Card>

        {/* Payment Table */}
        <Card title="Payment History" subtitle={`${filteredPayments.length} transactions`}>
          <div className="overflow-x-auto">
            <table className="table">
              <thead className="table-header">
                <tr>
                  <th className="table-cell text-left font-semibold">Payment ID</th>
                  <th className="table-cell text-left font-semibold">Company ID</th>
                  <th className="table-cell text-left font-semibold">Amount</th>
                  <th className="table-cell text-left font-semibold">Method</th>
                  <th className="table-cell text-left font-semibold">Status</th>
                  <th className="table-cell text-left font-semibold">Date</th>
                  <th className="table-cell text-left font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="table-cell text-center text-gray-500 py-8">
                      Loading...
                    </td>
                  </tr>
                ) : filteredPayments.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="table-cell text-center text-gray-500 py-8">
                      No payments found
                    </td>
                  </tr>
                ) : (
                  filteredPayments.map((payment) => (
                    <tr key={payment.id} className="hover:bg-gray-50">
                      <td className="table-cell font-mono text-sm">
                        {payment.id.substring(0, 8)}...
                      </td>
                      <td className="table-cell">
                        <p className="font-medium text-gray-900">{payment.companyId}</p>
                        {payment.subscriptionId && (
                          <p className="text-sm text-gray-500">Sub: {payment.subscriptionId.substring(0, 8)}</p>
                        )}
                      </td>
                      <td className="table-cell font-semibold text-gray-900">
                        {formatCurrency(payment.amount)}
                      </td>
                      <td className="table-cell">
                        <span className="text-sm text-gray-600 capitalize">
                          {payment.paymentMethod}
                        </span>
                      </td>
                      <td className="table-cell">
                        {getStatusBadge(payment.status)}
                      </td>
                      <td className="table-cell text-sm text-gray-600">
                        {formatDate(payment.createdAt)}
                      </td>
                      <td className="table-cell">
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setSelectedPayment(payment);
                              loadInvoiceForPayment(payment.id);
                              setShowProofModal(true);
                            }}
                            className="text-blue-600 hover:text-blue-800"
                            title="View Details"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </button>
                          {payment.status === 'pending' && (
                            <>
                              <button
                                onClick={() => {
                                  setSelectedPayment(payment);
                                  handleVerifyPayment(payment.id);
                                }}
                                className="text-yellow-600 hover:text-yellow-800"
                                title="Verify Payment"
                                disabled={verifying}
                              >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                              </button>
                              <button
                                onClick={() => handleApprovePayment(payment.id)}
                                className="text-green-600 hover:text-green-800"
                                title="Approve Payment"
                              >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              </button>
                              <button
                                onClick={() => handleRejectPayment(payment.id)}
                                className="text-red-600 hover:text-red-800"
                                title="Reject Payment"
                              >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Payment Detail Modal */}
        {selectedPayment && (
          <Modal
            isOpen={showProofModal}
            onClose={() => {
              setShowProofModal(false);
              setSelectedPayment(null);
            }}
            title="Payment Details"
            size="lg"
          >
            <div className="space-y-4">
              {/* Verification Warnings */}
              {verificationWarnings.length > 0 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-yellow-800 mb-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <span className="font-semibold">Verification Warnings</span>
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-sm text-yellow-700">
                    {verificationWarnings.map((warning, idx) => (
                      <li key={idx}>{warning}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Invoice Details */}
              {selectedInvoice && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h4 className="font-semibold text-blue-900">Invoice Details</h4>
                      <p className="text-sm text-blue-700">#{selectedInvoice.invoiceNumber}</p>
                    </div>
                    <button
                      onClick={() => window.open(invoicesService.downloadInvoice(selectedInvoice.id), '_blank')}
                      className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      Download
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-blue-700">Amount:</span>
                      <span className="ml-2 font-semibold">{selectedInvoice.currency} {selectedInvoice.amount.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-blue-700">Status:</span>
                      <span className="ml-2 font-semibold capitalize">{selectedInvoice.status}</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Payment ID</label>
                  <p className="text-gray-900 font-mono text-sm">{selectedPayment.id}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Status</label>
                  <div className="mt-1">{getStatusBadge(selectedPayment.status)}</div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Company ID</label>
                  <p className="text-gray-900">{selectedPayment.companyId}</p>
                </div>
                {selectedPayment.subscriptionId && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">Subscription ID</label>
                    <p className="text-gray-900 font-mono text-sm">{selectedPayment.subscriptionId}</p>
                  </div>
                )}
                <div>
                  <label className="text-sm font-medium text-gray-700">Amount</label>
                  <p className="text-gray-900 font-semibold">
                    {formatCurrency(selectedPayment.amount)}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Payment Method</label>
                  <p className="text-gray-900 capitalize">{selectedPayment.paymentMethod}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Created At</label>
                  <p className="text-gray-900">{formatDate(selectedPayment.createdAt)}</p>
                </div>
                {selectedPayment.approvedAt && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">Approved At</label>
                    <p className="text-gray-900">{formatDate(selectedPayment.approvedAt)}</p>
                  </div>
                )}
                {selectedPayment.approvedBy && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">Approved By</label>
                    <p className="text-gray-900">{selectedPayment.approvedBy}</p>
                  </div>
                )}
                {selectedPayment.rejectionReason && (
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-gray-700">Rejection Reason</label>
                    <p className="text-red-600 bg-red-50 p-3 rounded-lg">{selectedPayment.rejectionReason}</p>
                  </div>
                )}
              </div>

              {selectedPayment.notes && (
                <div>
                  <label className="text-sm font-medium text-gray-700">Notes</label>
                  <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">{selectedPayment.notes}</p>
                </div>
              )}

              {selectedPayment.paymentProof && (
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">Payment Proof</label>
                  <div className="border rounded-lg overflow-hidden">
                    {selectedPayment.paymentProof.endsWith('.pdf') ? (
                      <embed 
                        src={`http://localhost:3000${selectedPayment.paymentProof}`}
                        type="application/pdf"
                        className="w-full h-96"
                      />
                    ) : (
                      <img 
                        src={`http://localhost:3000${selectedPayment.paymentProof}`}
                        alt="Payment Proof"
                        className="w-full rounded-lg border border-gray-200"
                      />
                    )}
                  </div>
                </div>
              )}

              {/* Action Buttons for Pending Payments */}
              {selectedPayment.status === 'pending' && (
                <div className="flex gap-3 pt-4 border-t">
                  <button
                    onClick={() => {
                      handleVerifyPayment(selectedPayment.id);
                    }}
                    disabled={verifying}
                    className="flex-1 px-4 py-2 bg-yellow-100 text-yellow-700 rounded-lg hover:bg-yellow-200 font-medium disabled:opacity-50"
                  >
                    {verifying ? 'Verifying...' : '🔍 Verify Payment'}
                  </button>
                  <button
                    onClick={() => {
                      handleApprovePayment(selectedPayment.id);
                      setShowProofModal(false);
                    }}
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
                  >
                    ✅ Approve
                  </button>
                  <button
                    onClick={() => {
                      handleRejectPayment(selectedPayment.id);
                      setShowProofModal(false);
                    }}
                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium"
                  >
                    ❌ Reject
                  </button>
                </div>
              )}
            </div>
          </Modal>
        )}
      </div>
    </DashboardLayout>
  );
};
