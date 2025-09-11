import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Set the base URL for the backend API.
// This is the crucial fix. We need to point the frontend to the correct backend server.
const API_BASE_URL = 'http://localhost:8080';

const TransactionsOverview = () => {
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ gateway: 'All', status: 'All' });
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        // Updated API call to use the correct backend URL and route
        const response = await axios.get(`${API_BASE_URL}/api/transactions`);
        setTransactions(response.data);
      } catch (err) {
        setError("Failed to fetch transactions. Please check your backend server.");
        console.error("API call error:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTransactions();
  }, []); // The empty dependency array ensures this runs only once when the component mounts

  // Filtered and sorted transactions
  const filteredTransactions = transactions.filter(transaction => {
    const gatewayMatch = filters.gateway === 'All' || transaction.gateway === filters.gateway;
    const statusMatch = filters.status === 'All' || transaction.status === filters.status;
    const searchMatch = Object.values(transaction).some(value =>
      String(value).toLowerCase().includes(searchTerm.toLowerCase())
    );
    return gatewayMatch && statusMatch && searchMatch;
  });

  const sortedTransactions = [...filteredTransactions].sort((a, b) => {
    if (sortConfig.key !== null) {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === 'ascending' ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === 'ascending' ? 1 : -1;
      }
    }
    return 0;
  });

  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Success':
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'Pending':
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'Failed':
      case 'failed':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
  };

  if (isLoading) return <div className="text-center py-8">Loading transactions...</div>;
  if (error) return <div className="text-center py-8 text-red-500">{error}</div>;

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Transactions Overview</h2>
      <div className="flex flex-col md:flex-row justify-between mb-4">
        {/* Search Input */}
        <input
          type="text"
          placeholder="Search all transactions..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="rounded-lg p-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 mb-2 md:mb-0 md:w-1/3"
        />

        {/* Filters */}
        <div className="flex space-x-2">
          <select
            value={filters.gateway}
            onChange={(e) => setFilters({ ...filters, gateway: e.target.value })}
            className="rounded-lg p-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          >
            <option value="All">All Gateways</option>
            <option value="Stripe">Stripe</option>
            <option value="PayPal">PayPal</option>
            <option value="Razorpay">Razorpay</option>
          </select>
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="rounded-lg p-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          >
            <option value="All">All Statuses</option>
            <option value="Success">Success</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
          </select>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer"
                onClick={() => requestSort('collect_id')}
              >
                Collection ID
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer"
                onClick={() => requestSort('custom_order_id')}
              >
                Custom Order ID
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer"
                onClick={() => requestSort('school_id')}
              >
                School ID
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer"
                onClick={() => requestSort('gateway')}
              >
                Gateway
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer"
                onClick={() => requestSort('transaction_amount')}
              >
                Transaction Amount
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer"
                onClick={() => requestSort('status')}
              >
                Status
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {sortedTransactions.length > 0 ? (
              sortedTransactions.map((transaction, index) => (
                <tr key={index}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">{transaction.collect_id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">{transaction.custom_order_id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">{transaction.school_id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">{transaction.gateway}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">{formatAmount(transaction.transaction_amount)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(transaction.status)}`}>
                      {transaction.status}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="text-center py-4 text-sm text-gray-500 dark:text-gray-400">
                  No transactions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const TransactionStatusCheck = () => {
  const [orderId, setOrderId] = useState('');
  const [status, setStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleCheckStatus = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setStatus(null);

    try {
      // Updated API call to use the correct backend URL and route
      const response = await axios.get(`${API_BASE_URL}/api/transactions/transaction-status/${orderId}`);
      setStatus(response.data);
    } catch (err) {
      setError("Failed to check status. Please check your backend server and the order ID.");
      console.error("API call error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Success':
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'Pending':
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'Failed':
      case 'failed':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Transaction Status Check</h2>
      <p className="mb-4">Enter a custom order ID to check the transaction status.</p>
      
      <form onSubmit={handleCheckStatus} className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-4">
        <input
          type="text"
          value={orderId}
          onChange={(e) => setOrderId(e.target.value)}
          placeholder="Enter Custom Order ID"
          className="rounded-lg p-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 flex-1 w-full md:w-auto"
        />
        <button
          type="submit"
          className="w-full md:w-auto px-4 py-2 rounded-lg font-semibold transition-colors bg-blue-500 hover:bg-blue-600 text-white disabled:bg-gray-400 disabled:cursor-not-allowed"
          disabled={isLoading}
        >
          {isLoading ? 'Checking...' : 'Check Status'}
        </button>
      </form>

      {status && (
        <div className="mt-6 p-4 rounded-lg shadow-lg bg-gray-50 dark:bg-gray-700 border-l-4 border-blue-500">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Status for Order ID: {status.custom_order_id}</p>
          <span className={`mt-2 px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${getStatusColor(status.status)}`}>
            {status.status}
          </span>
        </div>
      )}

      {error && (
        <div className="mt-6 p-4 rounded-lg shadow-lg bg-red-50 dark:bg-red-900 border-l-4 border-red-500 text-red-700 dark:text-red-300">
          <p>{error}</p>
        </div>
      )}
    </div>
  );
};

const App = () => {
  const [currentPage, setCurrentPage] = useState('overview');
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    // Check for user's preferred theme and apply it
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = localStorage.getItem('theme') === 'dark' || (localStorage.getItem('theme') === null && systemPrefersDark);
    setDarkMode(isDark);
    
    // This is the crucial line: it applies the class to the <html> tag
    document.documentElement.classList.toggle('dark', isDark);

  }, []);

  const toggleDarkMode = () => {
    setDarkMode(prevMode => {
      const newMode = !prevMode;
      localStorage.setItem('theme', newMode ? 'dark' : 'light');
      // This line toggles the class on the <html> tag when the button is clicked
      document.documentElement.classList.toggle('dark', newMode);
      return newMode;
    });
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'overview':
        return <TransactionsOverview />;
      case 'status-check':
        return <TransactionStatusCheck />;
      default:
        return <TransactionsOverview />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 dark:bg-gray-900 dark:text-gray-100 transition-colors duration-300 font-sans antialiased">
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 min-h-screen bg-white dark:bg-gray-800 shadow-lg p-6 flex flex-col justify-between">
          <div>
            <div className="text-3xl font-extrabold text-blue-600 dark:text-blue-400 mb-8">
              PayDash
            </div>
            <nav>
              <ul>
                <li className="mb-4">
                  <a
                    href="#"
                    onClick={() => setCurrentPage('overview')}
                    className={`flex items-center p-3 rounded-lg transition-colors ${
                      currentPage === 'overview'
                        ? 'bg-blue-100 text-blue-600 dark:bg-blue-800 dark:text-blue-200'
                        : 'text-gray-600 hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-gray-700'
                    }`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 mr-3"><line x1="8" x2="21" y1="6" y2="6"></line><line x1="8" x2="21" y1="12" y2="12"></line><line x1="8" x2="21" y1="18" y2="18"></line><line x1="3" x2="3.01" y1="6" y2="6"></line><line x1="3" x2="3.01" y1="12" y2="12"></line><line x1="3" x2="3.01" y1="18" y2="18"></line></svg>
                    <span className="font-medium">Transactions</span>
                  </a>
                </li>
                <li className="mb-4">
                  <a
                    href="#"
                    onClick={() => setCurrentPage('status-check')}
                    className={`flex items-center p-3 rounded-lg transition-colors ${
                      currentPage === 'status-check'
                        ? 'bg-blue-100 text-blue-600 dark:bg-blue-800 dark:text-blue-200'
                        : 'text-gray-600 hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-gray-700'
                    }`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 mr-3"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>
                    <span className="font-medium">Status Check</span>
                  </a>
                </li>
              </ul>
            </nav>
          </div>
          <div className="flex items-center justify-center p-2 rounded-lg cursor-pointer bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors" onClick={toggleDarkMode}>
            {darkMode ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-yellow-400"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2"></path><path d="M12 20v2"></path><path d="M4.93 4.93l1.41 1.41"></path><path d="M17.66 17.66l1.41 1.41"></path><path d="M2 12h2"></path><path d="M20 12h2"></path><path d="M6.34 17.66l-1.41 1.41"></path><path d="M19.07 4.93l-1.41 1.41"></path></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-gray-500"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path></svg>
            )}
          </div>
        </div>

        {/* Main Content */}
        <main className="flex-1 p-8 overflow-y-auto">
          {renderPage()}
        </main>
      </div>
    </div>
  );
};

export default App;
