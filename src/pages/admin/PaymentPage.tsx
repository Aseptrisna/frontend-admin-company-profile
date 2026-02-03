import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { FileUpload } from '../../components/common/FileUpload';
import type { SubscriptionPlan, PaymentAccount, Invoice } from '../../types';
import { CheckCircleIcon, ExclamationTriangleIcon, DocumentArrowDownIcon } from '@heroicons/react/24/outline';
import { paymentsService, subscriptionPlansService, paymentAccountsService, invoicesService } from '../../services';
import { useAuth } from '../../contexts/AuthContext';

export default function PaymentPage() {
  const { user } = useAuth();
  const [step, setStep] = useState(1); // 1: Select Plan, 2: Select Payment, 3: Upload Proof
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [paymentAccounts, setPaymentAccounts] = useState<PaymentAccount[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [selectedAccount, setSelectedAccount] = useState<PaymentAccount | null>(null);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [paymentProof, setPaymentProof] = useState<File | null>(null);
  const [notes, setNotes] = useState('');
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [loadingAccounts, setLoadingAccounts] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [createdPaymentId, setCreatedPaymentId] = useState<string | null>(null);
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loadingInvoice, setLoadingInvoice] = useState(false);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      setLoadingPlans(true);
      const data = await subscriptionPlansService.getActivePlans();
      setPlans(data);
    } catch (error: any) {
      console.error('Error loading plans:', error);
      toast.error(error.response?.data?.message || 'Failed to load subscription plans');
    } finally {
      setLoadingPlans(false);
    }
  };

  const loadPaymentAccounts = async () => {
    try {
      setLoadingAccounts(true);
      const data = await paymentAccountsService.getAll();
      setPaymentAccounts(data.filter((a) => a.isActive));
    } catch (error: any) {
      console.error('Error loading payment accounts:', error);
      toast.error(error.response?.data?.message || 'Failed to load payment methods');
    } finally {
      setLoadingAccounts(false);
    }
  };

  const loadInvoice = async (paymentId: string) => {
    try {
      setLoadingInvoice(true);
      const invoiceData = await invoicesService.getByPayment(paymentId);
      setInvoice(invoiceData);
    } catch (error: any) {
      console.error('Error loading invoice:', error);
      // Invoice might not exist yet, not a critical error
    } finally {
      setLoadingInvoice(false);
    }
  };

  const handleFileChange = (file: File | null) => {
    setPaymentProof(file);
  };

  const handleSubmitPayment = async () => {
    if (!selectedPlan || !selectedAccount || !user?.companyId) {
      toast.error('Please complete all required fields');
      return;
    }

    try {
      setSubmitting(true);
      
      const amount = billingCycle === 'yearly' 
        ? selectedPlan.price * 12 * 0.8 
        : selectedPlan.price;

      const paymentMethod = selectedAccount.type;

      // Create payment submission (without proof initially)
      const payment = await paymentsService.create({
        subscriptionId: selectedPlan.id,
        paymentAccountId: selectedAccount.id,
        amount,
        paymentMethod: paymentMethod as 'bank_transfer' | 'e-wallet' | 'credit_card',
        paymentProof: '', // Will upload separately
        notes: notes || undefined,
      });

      setCreatedPaymentId(payment.id);
      
      // Fetch invoice
      await loadInvoice(payment.id);
      
      // Move to step 3 to upload proof
      setStep(3);
      
      toast.success('Payment created! Please upload your payment proof.');
      
    } catch (error: any) {
      console.error('Error creating payment:', error);
      toast.error(error.response?.data?.message || 'Failed to create payment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUploadProof = async () => {
    if (!paymentProof || !createdPaymentId) {
      toast.error('Please select a payment proof file');
      return;
    }

    try {
      setSubmitting(true);
      
      // Upload proof using the service
      await paymentsService.uploadProof(createdPaymentId, paymentProof);

      toast.success(
        '✅ Payment proof uploaded successfully! Your payment will be verified by our team within 1-2 business days.',
        { autoClose: 5000 }
      );
      
      // Reset form
      setStep(1);
      setSelectedPlan(null);
      setSelectedAccount(null);
      setPaymentProof(null);
      setNotes('');
      setCreatedPaymentId(null);
      setInvoice(null);
      
      // Redirect to history page after 2 seconds
      setTimeout(() => {
        window.location.href = '/admin/payment-history';
      }, 2000);
      
    } catch (error: any) {
      console.error('Error uploading proof:', error);
      toast.error(error.response?.data?.message || 'Failed to upload payment proof. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getPaymentIcon = (type: string) => {
    switch (type) {
      case 'bank_transfer':
        return '🏦';
      case 'e-wallet':
        return '💳';
      case 'crypto':
        return '₿';
      default:
        return '💰';
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Payment
        </h1>
        <p className="text-gray-600 mt-1">Subscribe or renew your plan</p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-center gap-4">
        {[
          { num: 1, label: 'Select Plan' },
          { num: 2, label: 'Payment Method' },
          { num: 3, label: 'Upload Proof' },
        ].map((s, idx) => (
          <div key={s.num} className="flex items-center">
            <div className="flex items-center gap-2">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                  step >= s.num
                    ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                    : 'bg-gray-200 text-gray-500'
                }`}
              >
                {step > s.num ? <CheckCircleIcon className="w-6 h-6" /> : s.num}
              </div>
              <span className={`font-medium ${step >= s.num ? 'text-gray-900' : 'text-gray-400'}`}>
                {s.label}
              </span>
            </div>
            {idx < 2 && (
              <div className={`w-16 h-1 mx-2 ${step > s.num ? 'bg-gradient-to-r from-blue-500 to-purple-500' : 'bg-gray-200'}`} />
            )}
          </div>
        ))}
      </div>

      {/* Step 1: Select Plan */}
      {step === 1 && (
        <div className="space-y-6">
          {loadingPlans ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="mt-4 text-gray-600">Loading subscription plans...</p>
            </div>
          ) : plans.length === 0 ? (
            <Card>
              <div className="text-center py-12">
                <ExclamationTriangleIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">No Plans Available</h3>
                <p className="text-gray-500">
                  Please contact support to set up subscription plans.
                </p>
              </div>
            </Card>
          ) : (
            <>
          {/* Billing Cycle Toggle */}
          <div className="flex justify-center">
            <div className="bg-gray-100 rounded-lg p-1 inline-flex">
              <button
                onClick={() => setBillingCycle('monthly')}
                className={`px-6 py-2 rounded-lg font-medium transition-all ${
                  billingCycle === 'monthly'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBillingCycle('yearly')}
                className={`px-6 py-2 rounded-lg font-medium transition-all ${
                  billingCycle === 'yearly'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Yearly <span className="text-green-600 text-sm">(Save 20%)</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan) => {
              const monthlyPrice = plan.price;
              const yearlyPrice = plan.price * 12 * 0.8;
              const displayPrice = billingCycle === 'yearly' ? yearlyPrice : monthlyPrice;

              return (
                <div
                  key={plan.id}
                  className={`border-2 rounded-xl p-6 cursor-pointer transition-all hover:shadow-lg ${
                    selectedPlan?.id === plan.id
                      ? 'border-blue-500 shadow-lg'
                      : 'border-gray-200 hover:border-gray-300'
                  } ${plan.isPopular ? 'relative' : ''}`}
                  onClick={() => setSelectedPlan(plan)}
                >
                  {plan.isPopular && (
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      <Badge variant="primary">⭐ Popular</Badge>
                    </div>
                  )}

                  <div className="text-center mb-6">
                    <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                    <div className="text-4xl font-bold text-blue-600 mb-1">
                      {plan.currency} {displayPrice.toLocaleString()}
                    </div>
                    <div className="text-gray-500">
                      per {billingCycle === 'yearly' ? 'year' : 'month'}
                    </div>
                  </div>

                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircleIcon className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="text-sm text-gray-600 space-y-1 border-t pt-4">
                    <div className="flex justify-between">
                      <span>Max Users:</span>
                      <span className="font-medium">{plan.maxUsers}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Storage:</span>
                      <span className="font-medium">{plan.maxStorage}GB</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end">
            <Button
              onClick={() => {
                setStep(2);
                loadPaymentAccounts();
              }}
              disabled={!selectedPlan}
              size="lg"
            >
              Continue to Payment →
            </Button>
          </div>
            </>
          )}
        </div>
      )}

      {/* Step 2: Select Payment Method */}
      {step === 2 && (
        <div className="space-y-6">
          {loadingAccounts ? (
            <Card>
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                <p className="mt-4 text-gray-600">Loading payment methods...</p>
              </div>
            </Card>
          ) : paymentAccounts.length === 0 ? (
            <Card>
              <div className="text-center py-12">
                <ExclamationTriangleIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">No Payment Methods Available</h3>
                <p className="text-gray-500 mb-4">
                  Please contact support to enable payment methods.
                </p>
                <Button variant="secondary" onClick={() => setStep(1)}>
                  ← Back to Plans
                </Button>
              </div>
            </Card>
          ) : (
          <>
            <Card>
              <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                <h3 className="font-semibold mb-2">Selected Plan: {selectedPlan?.name}</h3>
                <div className="text-2xl font-bold text-blue-600">
                  {selectedPlan?.currency}{' '}
                  {(billingCycle === 'yearly'
                    ? (selectedPlan?.price || 0) * 12 * 0.8
                    : selectedPlan?.price || 0
                  ).toLocaleString()}{' '}
                  <span className="text-sm text-gray-600">
                    / {billingCycle === 'yearly' ? 'year' : 'month'}
                  </span>
                </div>
              </div>

              <h3 className="font-semibold text-lg mb-4">Select Payment Method</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {paymentAccounts.map((account) => (
                  <div
                    key={account.id}
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-all hover:shadow-md ${
                      selectedAccount?.id === account.id
                        ? 'border-blue-500 shadow-md bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedAccount(account)}
                  >
                    <div className="flex items-start gap-3">
                      <div className="text-3xl">{getPaymentIcon(account.type)}</div>
                      <div className="flex-1">
                        <h4 className="font-semibold mb-1">{account.name || account.bankName}</h4>
                        <div className="text-sm text-gray-600 space-y-1">
                          <div>Account: {account.accountNumber}</div>
                          {account.accountName && <div>Name: {account.accountName}</div>}
                          {account.bankName && <div>Bank: {account.bankName}</div>}
                        </div>
                        {account.qrCode && (
                          <div className="mt-3">
                            <img
                              src={account.qrCode}
                              alt="QR Code"
                              className="w-32 h-32 border rounded"
                            />
                          </div>
                        )}
                        {account.instructions && (
                          <div className="mt-2 text-xs text-gray-500 bg-gray-50 p-2 rounded">
                            {account.instructions}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <div className="flex justify-between">
              <Button variant="secondary" onClick={() => setStep(1)}>
                ← Back
              </Button>
              <Button onClick={handleSubmitPayment} disabled={!selectedAccount || submitting} isLoading={submitting}>
                Continue to Upload →
              </Button>
            </div>
          </>
          )}
        </div>
      )}

      {/* Step 3: Upload Payment Proof */}
      {step === 3 && (
        <div className="space-y-6">
          {/* Invoice Section */}
          {loadingInvoice ? (
            <Card>
              <div className="text-center py-8">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading invoice...</p>
              </div>
            </Card>
          ) : invoice ? (
            <Card>
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                <div>
                  <h3 className="font-semibold text-green-900">Invoice Generated</h3>
                  <p className="text-sm text-green-700">Invoice #{invoice.invoiceNumber}</p>
                  <p className="text-xs text-green-600 mt-1">
                    Amount: {invoice.currency} {invoice.amount.toLocaleString()}
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => window.open(invoicesService.downloadInvoice(invoice.id), '_blank')}
                >
                  <DocumentArrowDownIcon className="w-4 h-4 mr-1" />
                  Download Invoice
                </Button>
              </div>
            </Card>
          ) : null}

          <Card title="📤 Upload Payment Proof">
            <div className="space-y-6">
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <h4 className="font-semibold text-yellow-900 mb-2">Payment Instructions</h4>
                <ol className="list-decimal list-inside space-y-1 text-sm text-yellow-800">
                  <li>Download the invoice above for your records</li>
                  <li>Transfer the exact amount to the selected payment account</li>
                  <li>Take a clear screenshot or photo of the payment receipt</li>
                  <li>Upload the payment proof below</li>
                  <li>Submit for verification</li>
                </ol>
              </div>

              <div className="p-4 bg-blue-50 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span className="font-medium">Plan:</span>
                  <span>{selectedPlan?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Amount to Pay:</span>
                  <span className="text-lg font-bold text-blue-600">
                    {selectedPlan?.currency}{' '}
                    {(billingCycle === 'yearly'
                      ? (selectedPlan?.price || 0) * 12 * 0.8
                      : selectedPlan?.price || 0
                    ).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Payment Method:</span>
                  <span>{selectedAccount?.bankName}</span>
                </div>
              </div>

              <FileUpload
                accept="image/*,application/pdf"
                maxSize={5 * 1024 * 1024}
                onUpload={handleFileChange}
                currentFile={paymentProof ? URL.createObjectURL(paymentProof) : undefined}
                onRemove={() => setPaymentProof(null)}
                label="Payment Proof *"
              />
            </div>
          </Card>

          <div className="flex justify-between">
            <Button variant="secondary" onClick={() => setStep(2)} disabled={submitting}>
              ← Back
            </Button>
            <Button
              onClick={handleUploadProof} 
              isLoading={submitting} 
              disabled={!paymentProof || submitting}
              size="lg"
            >
              {submitting ? 'Submitting...' : '🚀 Submit Payment'}
            </Button>
          </div>
        </div>
      )}
    </div>
    </DashboardLayout>
  );
}
