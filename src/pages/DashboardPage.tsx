import React, { useMemo } from 'react';
import { useTenants } from '../hooks/useTenants';
import { useRents } from '../hooks/useRents';
import { useHouses } from '../hooks/useHouses';
import { 
  UsersIcon, 
  CurrencyRupeeIcon, 
  CheckCircleIcon, 
  ClockIcon,
  BuildingOfficeIcon
} from '@heroicons/react/24/outline';

const DashboardPage: React.FC = () => {
  const { houses, loading: housesLoading } = useHouses();
  const { tenants, loading: tenantsLoading } = useTenants();
  const { rents, loading: rentsLoading } = useRents();

  const currentMonth = new Date().toISOString().slice(0, 7);

  const stats = useMemo(() => {
    const totalTenants = tenants.length;
    const currentMonthRents = rents.filter(r => r.paid_for_month === currentMonth);
    const paidRents = currentMonthRents.filter(r => r.status === 'paid').length;
    const pendingRents = totalTenants - paidRents;
    const totalRevenue = rents
      .filter(r => r.status === 'paid')
      .reduce((sum, r) => sum + Number(r.amount_paid), 0);

    return [
      { name: 'Total Houses', value: houses.length, icon: BuildingOfficeIcon, color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-100 dark:bg-purple-900/30' },
      { name: 'Total Tenants', value: totalTenants, icon: UsersIcon, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-100 dark:bg-blue-900/30' },
      { name: 'Paid (This Month)', value: paidRents, icon: CheckCircleIcon, color: 'text-green-600 dark:text-green-400', bg: 'bg-green-100 dark:bg-green-900/30' },
      { name: 'Pending (This Month)', value: Math.max(0, pendingRents), icon: ClockIcon, color: 'text-yellow-600 dark:text-yellow-400', bg: 'bg-yellow-100 dark:bg-yellow-900/30' },
      { name: 'Total Revenue', value: `₹${totalRevenue.toLocaleString()}`, icon: CurrencyRupeeIcon, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-100 dark:bg-indigo-900/30' },
    ];
  }, [houses, tenants, rents, currentMonth]);

  const houseStats = useMemo(() => {
    return houses.map(house => {
      const houseTenants = tenants.filter(t => t.house_id === house.id);
      const houseRents = rents.filter(r => 
        houseTenants.some(t => t.id === r.tenant_id) && r.paid_for_month === currentMonth
      );
      const paid = houseRents.filter(r => r.status === 'paid').length;
      
      return {
        ...house,
        tenantCount: houseTenants.length,
        paidCount: paid,
        pendingCount: houseTenants.length - paid
      };
    });
  }, [houses, tenants, rents, currentMonth]);

  if (tenantsLoading || rentsLoading || housesLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-8">Dashboard</h1>
      
      {/* Global Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((item) => (
          <div key={item.name} className="bg-white dark:bg-gray-900 overflow-hidden shadow rounded-lg border border-gray-200 dark:border-gray-800 transition-colors">
            <div className="p-5">
              <div className="flex items-center">
                <div className={`flex-shrink-0 p-3 rounded-md ${item.bg}`}>
                  <item.icon className={`h-6 w-6 ${item.color}`} aria-hidden="true" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">{item.name}</dt>
                    <dd className="text-lg font-bold text-gray-900 dark:text-gray-100">{item.value}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Per House Summary */}
      <div className="mt-12">
        <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">House Summary (This Month)</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {houseStats.map((house) => (
            <div key={house.id} className="bg-white dark:bg-gray-900 p-6 rounded-lg border border-gray-200 dark:border-gray-800">
              <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-2 truncate">{house.name}</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">Tenants:</span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">{house.tenantCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">Paid:</span>
                  <span className="font-medium text-green-600 dark:text-green-400">{house.paidCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">Pending:</span>
                  <span className="font-medium text-yellow-600 dark:text-yellow-400">{house.pendingCount}</span>
                </div>
              </div>
            </div>
          ))}
          {houseStats.length === 0 && (
            <div className="col-span-full p-8 text-center text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
              No houses defined.
            </div>
          )}
        </div>
      </div>

      <div className="mt-12">
        <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Recent Activity</h2>
        <div className="bg-white dark:bg-gray-900 shadow border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden transition-colors">
          <ul className="divide-y divide-gray-200 dark:divide-gray-800">
            {rents.slice(0, 5).map((rent: any) => (
              <li key={rent.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                <div className="flex items-center space-x-4">
                  <div className={`flex-shrink-0 p-2 rounded-full ${rent.status === 'paid' ? 'bg-green-100 dark:bg-green-900/30' : 'bg-yellow-100 dark:bg-yellow-900/30'}`}>
                    {rent.status === 'paid' ? (
                      <CheckCircleIcon className="h-5 w-5 text-green-600 dark:text-green-400" />
                    ) : (
                      <ClockIcon className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                      {rent.tenants?.name} paid ₹{rent.amount_paid}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      For {rent.paid_for_month} • Paid on {new Date(rent.payment_date).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      rent.status === 'paid' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                    }`}>
                      {rent.status}
                    </span>
                  </div>
                </div>
              </li>
            ))}
            {rents.length === 0 && (
              <li className="p-8 text-center text-gray-500 dark:text-gray-400">No recent activity.</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
