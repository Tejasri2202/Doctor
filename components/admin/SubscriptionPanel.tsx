import React, { useState } from 'react';
import { FaEdit, FaEye, FaTimes, FaCalendar, FaDollarSign } from 'react-icons/fa';

interface Subscription {
  id: string;
  doctorName: string;
  email: string;
  planType: 'Basic' | 'Premium' | 'Enterprise';
  startDate: string;
  endDate: string;
  amount: string;
  status: 'active' | 'canceled';
}

interface SubscriptionPanelProps {
  subscriptions: Subscription[];
}

const SubscriptionPanel: React.FC<SubscriptionPanelProps> = ({ subscriptions }) => {
  const [selectedTab, setSelectedTab] = useState<'plans' | 'transactions' | 'all'>('plans');

  // Mock subscription plans data
  const subscriptionPlans = [
    {
      id: 'basic',
      name: 'Basic',
      price: '$49.99/month',
      color: 'bg-blue-500',
      dotColor: 'bg-blue-500'
    },
    {
      id: 'premium',
      name: 'Premium',
      price: '$99.99/month',
      color: 'bg-green-500',
      dotColor: 'bg-green-500'
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: '$199.99/month',
      color: 'bg-purple-500',
      dotColor: 'bg-purple-500'
    }
  ];

  // Mock recent transactions
  const recentTransactions = [
    {
      id: '1',
      doctorName: 'Dr. Sarah Johnson',
      planType: 'Premium',
      amount: '$99.99',
      status: 'Paid' as const
    },
    {
      id: '2',
      doctorName: 'Dr. Michael Chen',
      planType: 'Basic',
      amount: '$49.99',
      status: 'Paid' as const
    }
  ];

  const getPlanColor = (planType: string) => {
    const colors: Record<string, string> = {
      Basic: 'text-blue-600 bg-blue-100',
      Premium: 'text-green-600 bg-green-100',
      Enterprise: 'text-purple-600 bg-purple-100'
    };
    return colors[planType] || 'text-gray-600 bg-gray-100';
  };

  const getStatusColor = (status: string) => {
    return status === 'active' 
      ? 'text-green-600 bg-green-100' 
      : 'text-red-600 bg-red-100';
  };

  return (
    <div className="space-y-6">
      {/* Top Stats Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Total Revenue */}
        <div className="bg-white shadow-lg rounded-xl p-6 flex flex-col justify-between h-36">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-medium text-gray-500">Total Revenue</h3>
            <FaDollarSign className="text-gray-700" />
          </div>
          <div>
            <p className="text-3xl font-bold text-gray-800">$149.98</p>
            <p className="text-sm text-gray-500">Monthly recurring revenue</p>
          </div>
        </div>

        {/* Active Subscriptions */}
        <div className="bg-white shadow-lg rounded-xl p-6 flex flex-col justify-between h-36">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-medium text-gray-500">Active Subscriptions</h3>
            <FaCalendar className="text-gray-700" />
          </div>
          <div>
            <p className="text-3xl font-bold text-gray-800">2</p>
            <p className="text-sm text-gray-500">Currently paying users</p>
          </div>
        </div>

        {/* Growth Rate */}
        <div className="bg-white shadow-lg rounded-xl p-6 flex flex-col justify-between h-36">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-medium text-gray-500">Growth Rate</h3>
            <div className="text-gray-700">📈</div>
          </div>
          <div>
            <p className="text-3xl font-bold text-gray-800">+12%</p>
            <p className="text-sm text-gray-500">Month over month</p>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Subscription Plans */}
        <div className="bg-white shadow-lg rounded-xl p-6">
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800">Subscription Plans</h3>
            <p className="text-sm text-gray-500">Manage available subscription tiers</p>
          </div>
          
          <div className="space-y-4">
            {subscriptionPlans.map((plan) => (
              <div key={plan.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${plan.dotColor}`}></div>
                  <div>
                    <p className="font-medium text-gray-800">{plan.name}</p>
                    <p className="text-sm text-gray-500">{plan.price}</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors">
                    Edit
                  </button>
                  <button className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors flex items-center">
                    <FaEye className="mr-1" />
                    View
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white shadow-lg rounded-xl p-6">
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800">Recent Transactions</h3>
            <p className="text-sm text-gray-500">Latest subscription payments</p>
          </div>
          
          <div className="space-y-4">
            {recentTransactions.map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div>
                  <p className="font-medium text-gray-800">{transaction.doctorName}</p>
                  <p className="text-sm text-gray-500">{transaction.planType} - {transaction.amount}</p>
                </div>
                <span className="px-3 py-1 text-xs bg-blue-600 text-white rounded-full font-medium">
                  {transaction.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* All Subscriptions Table */}
      <div className="bg-white shadow-lg rounded-xl p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800">All Subscriptions</h3>
          <p className="text-sm text-gray-500">Manage doctor subscriptions and billing</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Doctor
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Plan
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Period
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {subscriptions.map((subscription) => (
                <tr key={subscription.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <div>
                      <p className="font-medium text-gray-900">{subscription.doctorName}</p>
                      <p className="text-sm text-gray-500">{subscription.email}</p>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getPlanColor(subscription.planType)}`}>
                      {subscription.planType}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="text-sm text-gray-900">
                      <div className="flex items-center">
                        <FaCalendar className="mr-1 text-gray-400" />
                        {subscription.startDate} - {subscription.endDate}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-sm font-medium text-gray-900">{subscription.amount}</p>
                  </td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full capitalize ${getStatusColor(subscription.status)}`}>
                      {subscription.status}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex space-x-2">
                      <button className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors flex items-center">
                        <FaEye className="mr-1" />
                        View
                      </button>
                      {subscription.status === 'active' ? (
                        <button className="px-3 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700 transition-colors">
                          Cancel
                        </button>
                      ) : (
                        <button className="px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700 transition-colors">
                          Reactivate
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionPanel;