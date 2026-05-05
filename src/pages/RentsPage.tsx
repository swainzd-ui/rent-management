import React, { useState, useMemo } from 'react';
import { useRents } from '../hooks/useRents';
import { useTenants } from '../hooks/useTenants';
import { useHouses } from '../hooks/useHouses';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Input } from '../components/Input';
import { PlusIcon, TrashIcon, CheckCircleIcon, ClockIcon, FunnelIcon } from '@heroicons/react/24/outline';

const RentsPage: React.FC = () => {
  const { rents, loading: rentsLoading, addRent, updateRentStatus, deleteRent } = useRents();
  const { tenants } = useTenants();
  const { houses } = useHouses();
  const { role } = useAuth();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedHouseId, setSelectedHouseId] = useState<string>('all');
  
  const [formData, setFormData] = useState({
    tenant_id: '',
    paid_for_month: new Date().toISOString().slice(0, 7), // YYYY-MM
    payment_date: new Date().toISOString().slice(0, 10), // YYYY-MM-DD
    amount_paid: 0,
    status: 'paid' as 'paid' | 'pending',
    type: 'rent' as 'rent' | 'advance',
    notes: '',
  });

  const handleOpenModal = () => {
    setFormData({
      tenant_id: tenants[0]?.id || '',
      paid_for_month: new Date().toISOString().slice(0, 7),
      payment_date: new Date().toISOString().slice(0, 10),
      amount_paid: tenants[0]?.rent_amount || 0,
      status: 'paid',
      type: 'rent',
      notes: '',
    });
    setIsModalOpen(true);
  };

  const handleTenantChange = (tenantId: string) => {
    const tenant = tenants.find(t => t.id === tenantId);
    setFormData({
      ...formData,
      tenant_id: tenantId,
      amount_paid: tenant?.rent_amount || 0,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addRent(formData);
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    if (role !== 'admin') return;
    const newStatus = currentStatus === 'paid' ? 'pending' : 'paid';
    await updateRentStatus(id, newStatus as 'paid' | 'pending');
  };

  // Filter rents based on selected house
  const filteredRents = useMemo(() => {
    if (selectedHouseId === 'all') return rents;
    
    // Get all tenant IDs belonging to the selected house
    const houseTenantIds = tenants
      .filter(t => t.house_id === selectedHouseId)
      .map(t => t.id);
      
    return rents.filter(r => houseTenantIds.includes(r.tenant_id));
  }, [rents, tenants, selectedHouseId]);

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Rent Tracking</h1>
        <div className="flex flex-col sm:flex-row w-full sm:w-auto gap-2">
          {/* House Filter */}
          <div className="relative flex-1 sm:flex-initial">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FunnelIcon className="h-4 w-4 text-gray-400" />
            </div>
            <select
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 transition-colors appearance-none"
              value={selectedHouseId}
              onChange={(e) => setSelectedHouseId(e.target.value)}
            >
              <option value="all">All Houses</option>
              {houses.map(h => (
                <option key={h.id} value={h.id}>{h.name}</option>
              ))}
            </select>
          </div>
          
          {role === 'admin' && (
            <Button onClick={handleOpenModal} className="flex items-center w-full sm:w-auto justify-center" disabled={tenants.length === 0}>
              <PlusIcon className="h-5 w-5 mr-2" />
              <span className="sm:hidden">Record</span>
              <span className="hidden sm:inline">Record Payment</span>
            </Button>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 shadow-sm border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden transition-colors">
        <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-gray-800">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Tenant</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Payment Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">For Month</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Notes</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
              {rentsLoading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-4 text-center text-gray-500 dark:text-gray-400">Loading rent history...</td>
                </tr>
              ) : filteredRents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-4 text-center text-gray-500 dark:text-gray-400">No rent payments found for this selection.</td>
                </tr>
              ) : (
                filteredRents.map((rent: any) => (
                  <tr key={rent.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{rent.tenants?.name}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">Room {rent.tenants?.room_number}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{new Date(rent.payment_date).toLocaleDateString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{rent.paid_for_month}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">₹{rent.amount_paid}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors ${
                        rent.type === 'advance' 
                          ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300' 
                          : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                      }`}>
                        {rent.type === 'advance' ? 'Advance' : 'Rent'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button 
                        onClick={() => handleToggleStatus(rent.id, rent.status)}
                        disabled={role !== 'admin'}
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors ${
                          rent.status === 'paid' 
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' 
                            : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                        } ${role === 'admin' ? 'cursor-pointer hover:bg-opacity-80' : 'cursor-default'}`}
                      >
                        {rent.status === 'paid' ? (
                          <CheckCircleIcon className="h-4 w-4 mr-1" />
                        ) : (
                          <ClockIcon className="h-4 w-4 mr-1" />
                        )}
                        {rent.status.charAt(0).toUpperCase() + rent.status.slice(1)}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 truncate max-w-xs">{rent.notes}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      {role === 'admin' ? (
                        <button onClick={() => deleteRent(rent.id)} className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300">
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      ) : (
                        <span className="text-gray-400 dark:text-gray-600">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Record Rent Payment"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Select Tenant</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 transition-colors"
              value={formData.tenant_id}
              onChange={(e) => handleTenantChange(e.target.value)}
              required
            >
              {tenants.map(t => (
                <option key={t.id} value={t.id}>{t.name} (Room {t.room_number})</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Payment Date"
              type="date"
              required
              value={formData.payment_date}
              onChange={(e) => setFormData({ ...formData, payment_date: e.target.value })}
            />
            <Input
              label="Paid For Month"
              type="month"
              required
              value={formData.paid_for_month}
              onChange={(e) => setFormData({ ...formData, paid_for_month: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Amount Paid"
              type="number"
              required
              value={formData.amount_paid}
              onChange={(e) => setFormData({ ...formData, amount_paid: Number(e.target.value) })}
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Payment Type</label>
              <select
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 transition-colors"
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as 'rent' | 'advance' })}
              >
                <option value="rent">Rent</option>
                <option value="advance">Advance</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 transition-colors"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as 'paid' | 'pending' })}
            >
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
            </select>
          </div>
          <Input
            label="Notes / Comments"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="e.g. Paid via UPI"
          />
          <div className="flex justify-end pt-4">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)} className="mr-2">
              Cancel
            </Button>
            <Button type="submit">
              Record Payment
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default RentsPage;
