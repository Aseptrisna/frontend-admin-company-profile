import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import type { PaymentAccount } from '../../types';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';
import { FileUpload } from '../../components/common';
import { paymentAccountsService } from '../../services';
import type { CreatePaymentAccountData, UpdatePaymentAccountData } from '../../services/payment-accounts.service';

export default function PaymentAccountsPage() {
  const [accounts, setAccounts] = useState<PaymentAccount[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'bank_transfer' | 'e-wallet'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<PaymentAccount | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [formData, setFormData] = useState<Partial<PaymentAccount>>({
    name: '',
    type: 'bank_transfer',
    accountNumber: '',
    accountName: '',
    bankName: '',
    qrCode: '',
    instructions: '',
    isActive: true,
    isDefault: false,
  });

  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = async () => {
    setIsLoading(true);
    try {
      const data = await paymentAccountsService.getAll();
      setAccounts(data);
    } catch (error) {
      console.error('Failed to load payment accounts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Filter accounts
  const filteredAccounts = accounts.filter((account) => {
    const matchesSearch =
      account.bankName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      account.accountNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      account.accountName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      account.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || account.type === filterType;
    const matchesStatus = filterStatus === 'all' || (account.isActive ? 'active' : 'inactive') === filterStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      let savedAccount: PaymentAccount;

      if (isEditing && selectedAccount) {
        const updateData: UpdatePaymentAccountData = {
          name: formData.name,
          type: formData.type as 'bank_transfer' | 'e-wallet',
          accountNumber: formData.accountNumber,
          accountName: formData.accountName || '',
          bankName: formData.bankName,
          qrCode: formData.qrCode,
          instructions: formData.instructions,
          isDefault: formData.isDefault,
          isActive: formData.isActive,
        };
        
        savedAccount = await paymentAccountsService.update(selectedAccount.id, updateData);

        // Upload QR code if a new file was selected
        if (uploadedFile) {
          await paymentAccountsService.uploadQr(savedAccount.id, uploadedFile);
        }

        toast.success('Payment account updated successfully');
      } else {
        const createData: CreatePaymentAccountData = {
          name: formData.name || '',
          type: (formData.type as 'bank_transfer' | 'e-wallet') || 'bank_transfer',
          accountNumber: formData.accountNumber || '',
          accountName: formData.accountName || '',
          bankName: formData.bankName,
          qrCode: formData.qrCode,
          instructions: formData.instructions,
          isDefault: formData.isDefault,
          isActive: formData.isActive,
        };
        
        savedAccount = await paymentAccountsService.create(createData);

        // Upload QR code if a file was selected
        if (uploadedFile) {
          await paymentAccountsService.uploadQr(savedAccount.id, uploadedFile);
        }

        toast.success('Payment account created successfully');
      }

      await loadAccounts();
      setIsModalOpen(false);
      resetForm();
    } catch (error) {
      console.error('Failed to save payment account:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (account: PaymentAccount) => {
    setSelectedAccount(account);
    setUploadedFile(null);
    setFormData({
      name: account.name,
      type: account.type,
      accountNumber: account.accountNumber,
      accountName: account.accountName,
      bankName: account.bankName,
      qrCode: account.qrCode,
      instructions: account.instructions,
      isActive: account.isActive,
      isDefault: account.isDefault,
    });
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleView = (account: PaymentAccount) => {
    setSelectedAccount(account);
    setIsViewModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this payment account?')) {
      try {
        await paymentAccountsService.delete(id);
        toast.success('Payment account deleted successfully');
        await loadAccounts();
      } catch (error) {
        console.error('Failed to delete payment account:', error);
      }
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await paymentAccountsService.update(id, { isDefault: true });
      toast.success('Default payment account updated');
      await loadAccounts();
    } catch (error) {
      console.error('Failed to set default account:', error);
    }
  };

  const handleToggleStatus = async (id: string) => {
    const account = accounts.find(acc => acc.id === id);
    if (!account) return;

    try {
      await paymentAccountsService.update(id, { 
        isActive: !account.isActive 
      });
      toast.success(`Account ${account.isActive ? 'deactivated' : 'activated'} successfully`);
      await loadAccounts();
    } catch (error) {
      console.error('Failed to toggle account status:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'bank_transfer',
      accountNumber: '',
      accountName: '',
      bankName: '',
      qrCode: '',
      instructions: '',
      isActive: true,
      isDefault: false,
    });
    setUploadedFile(null);
    setSelectedAccount(null);
    setIsEditing(false);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'bank_transfer':
        return '🏦';
      case 'e-wallet':
        return '📱';
      case 'crypto':
        return '₿';
      default:
        return '💳';
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Payment Accounts</h1>
            <p className="text-gray-600 mt-1">Manage payment destination accounts</p>
          </div>
          <Button
            onClick={() => {
              resetForm();
            setIsModalOpen(true);
          }}
        >
          + Add Account
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <div className="p-6">
            <p className="text-gray-600 text-sm">Total Accounts</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{accounts.length}</p>
          </div>
        </Card>
        <Card>
          <div className="p-6">
            <p className="text-gray-600 text-sm">Active Accounts</p>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {accounts.filter((a) => a.isActive).length}
            </p>
          </div>
        </Card>
        <Card>
          <div className="p-6">
            <p className="text-gray-600 text-sm">Bank Transfers</p>
            <p className="text-3xl font-bold text-blue-600 mt-2">
              {accounts.filter((a) => a.type === 'bank_transfer').length}
            </p>
          </div>
        </Card>
        <Card>
          <div className="p-6">
            <p className="text-gray-600 text-sm">E-Wallets</p>
            <p className="text-3xl font-bold text-purple-600 mt-2">
              {accounts.filter((a) => a.type === 'e-wallet').length}
            </p>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <div className="p-6">
          {isLoading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="text-gray-600 mt-2">Loading payment accounts...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <Input
                type="text"
                placeholder="Search by bank, account number, or name..."
                value={searchTerm}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
              <select
                className="input"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as 'all' | 'bank_transfer' | 'e-wallet')}
              >
                <option value="all">All Types</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="e-wallet">E-Wallet</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                className="input"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as 'all' | 'active' | 'inactive')}
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          )}
        </div>
      </Card>

      {/* Accounts List */}
      <div className="grid grid-cols-1 gap-4">
        {isLoading ? (
          <Card>
            <div className="p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="text-gray-600 mt-4">Loading accounts...</p>
            </div>
          </Card>
        ) : filteredAccounts.length === 0 ? (
          <Card>
            <div className="p-12 text-center">
              <p className="text-gray-500">No payment accounts found</p>
            </div>
          </Card>
        ) : (
          filteredAccounts.map((account) => (
            <Card key={account.id}>
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    <div className="text-4xl">{getTypeIcon(account.type)}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-gray-900">
                          {account.bankName || account.name || 'Payment Account'}
                        </h3>
                        <Badge variant={account.isActive ? 'success' : 'danger'}>
                          {account.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                        {account.isDefault && <Badge variant="primary">Default</Badge>}
                      </div>
                      <div className="space-y-1">
                        <p className="text-gray-600">
                          <span className="font-medium">Account Number:</span> {account.accountNumber}
                        </p>
                        {account.accountName && (
                          <p className="text-gray-600">
                            <span className="font-medium">Account Name:</span> {account.accountName}
                          </p>
                        )}
                        {account.bankName && (
                          <p className="text-gray-600">
                            <span className="font-medium">Bank:</span> {account.bankName}
                          </p>
                        )}
                        <p className="text-gray-600">
                          <span className="font-medium">Type:</span>{' '}
                          {account.type.replace('_', ' ').toUpperCase()}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <Button variant="secondary" onClick={() => handleView(account)}>
                      View Details
                    </Button>
                    {!account.isDefault && (
                      <Button variant="secondary" onClick={() => handleSetDefault(account.id)}>
                        Set Default
                      </Button>
                    )}
                    <Button
                      variant={account.isActive ? 'danger' : 'success'}
                      onClick={() => handleToggleStatus(account.id)}
                    >
                      {account.isActive ? 'Deactivate' : 'Activate'}
                    </Button>
                    <Button variant="secondary" onClick={() => handleEdit(account)}>
                      Edit
                    </Button>
                    <Button variant="danger" onClick={() => handleDelete(account.id)}>
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          resetForm();
        }}
        title={isEditing ? 'Edit Payment Account' : 'Add Payment Account'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name *
            </label>
            <Input
              type="text"
              required
              value={formData.name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. BCA - Primary Account"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type *</label>
              <select
                className="input"
                required
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as 'bank_transfer' | 'e-wallet' })}
              >
                <option value="bank_transfer">Bank Transfer</option>
                <option value="e-wallet">E-Wallet</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Account Number *
              </label>
              <Input
                type="text"
                required
                value={formData.accountNumber}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, accountNumber: e.target.value })}
                placeholder="e.g. 1234567890"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Account Name
              </label>
              <Input
                type="text"
                value={formData.accountName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, accountName: e.target.value })}
                placeholder="e.g. PT TechCorp Indonesia"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bank/Provider Name
              </label>
              <Input
                type="text"
                value={formData.bankName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, bankName: e.target.value })}
                placeholder="e.g. Bank Central Asia"
              />
            </div>
          </div>

          <FileUpload
            label="QR Code"
            accept="image/*"
            maxSize={5 * 1024 * 1024}
            onUpload={(file) => setUploadedFile(file)}
            currentFile={formData.qrCode}
            onRemove={() => {
              setUploadedFile(null);
              setFormData({ ...formData, qrCode: '' });
            }}
            disabled={isSubmitting}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Instructions</label>
            <textarea
              className="input min-h-[100px]"
              value={formData.instructions}
              onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
              placeholder="Enter payment instructions for users..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                className="input"
                value={formData.isActive ? 'active' : 'inactive'}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.value === 'active' })}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div className="flex items-center pt-8">
              <input
                type="checkbox"
                id="isDefault"
                checked={formData.isDefault}
                onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                className="mr-2"
              />
              <label htmlFor="isDefault" className="text-sm font-medium text-gray-700">
                Set as default account
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setIsModalOpen(false);
                resetForm();
              }}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <span className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
                  {isEditing ? 'Updating...' : 'Creating...'}
                </>
              ) : (
                <>{isEditing ? 'Update' : 'Add'} Account</>
              )}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Details Modal */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false);
          setSelectedAccount(null);
        }}
        title="Payment Account Details"
      >
        {selectedAccount && (
          <div className="space-y-6">
            <div className="text-center">
              <div className="text-6xl mb-4">{getTypeIcon(selectedAccount.type)}</div>
              <h3 className="text-2xl font-bold text-gray-900">{selectedAccount.name}</h3>
              <div className="flex justify-center gap-2 mt-2">
                <Badge variant={selectedAccount.isActive ? 'success' : 'danger'}>
                  {selectedAccount.isActive ? 'Active' : 'Inactive'}
                </Badge>
                {selectedAccount.isDefault && <Badge variant="primary">Default Account</Badge>}
              </div>
            </div>

            <div className="border-t pt-6 space-y-4">
              <div>
                <p className="text-sm text-gray-600">Account Number</p>
                <p className="text-lg font-semibold text-gray-900">{selectedAccount.accountNumber}</p>
              </div>
              {selectedAccount.accountName && (
                <div>
                  <p className="text-sm text-gray-600">Account Name</p>
                  <p className="text-lg font-semibold text-gray-900">{selectedAccount.accountName}</p>
                </div>
              )}
              {selectedAccount.bankName && (
                <div>
                  <p className="text-sm text-gray-600">Bank/Provider</p>
                  <p className="text-lg font-semibold text-gray-900">{selectedAccount.bankName}</p>
                </div>
              )}
              <div>
                <p className="text-sm text-gray-600">Type</p>
                <p className="text-lg font-semibold text-gray-900">
                  {selectedAccount.type.replace('_', ' ').toUpperCase()}
                </p>
              </div>
            </div>

            {selectedAccount.qrCode && (
              <div className="border-t pt-6">
                <p className="text-sm text-gray-600 mb-3">QR Code</p>
                <div className="flex justify-center">
                  <img
                    src={selectedAccount.qrCode}
                    alt="QR Code"
                    className="w-64 h-64 border rounded-lg"
                  />
                </div>
              </div>
            )}

            {selectedAccount.instructions && (
              <div className="border-t pt-6">
                <p className="text-sm text-gray-600 mb-2">Payment Instructions</p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-gray-900 whitespace-pre-wrap">{selectedAccount.instructions}</p>
                </div>
              </div>
            )}

            <div className="border-t pt-6 text-sm text-gray-600">
              {selectedAccount.createdAt && <p>Created: {new Date(selectedAccount.createdAt).toLocaleString()}</p>}
              {selectedAccount.updatedAt && <p>Updated: {new Date(selectedAccount.updatedAt).toLocaleString()}</p>}
            </div>

            <div className="flex justify-end pt-4">
              <Button
                onClick={() => {
                  setIsViewModalOpen(false);
                  setSelectedAccount(null);
                }}
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
      </div>
    </DashboardLayout>
  );
}
