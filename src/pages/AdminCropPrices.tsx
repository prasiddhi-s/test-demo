import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';

interface MarketData {
  state: string;
  district: string;
  market: string;
  commodity: string;
  variety: string;
  arrival_date: string;
  min_price: string;
  max_price: string;
  modal_price: string;
}

const AdminCropPrices: React.FC = () => {
  const [data, setData] = useState<MarketData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  // Hardcoded API Key for testing/production as per user request
  const apiKey = "579b464db66ec23bdd0000018a744841a4a64156517a6b08b620cc6a";

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError('');

    try {
      // Using the Agmarknet API resource ID from data.gov.in
      // Resource ID: 9ef84268-d588-465a-a308-a864a43d0070
      // Added sort by arrival_date desc ensuring latest data
      // Increased limit to 2000 to get "all" vegetables/fruits
      // Note: Data.gov.in might not support sort in valid OGD format easily via param 'sort[arrival_date]=desc', 
      // but let's try standard OGD params or rely on controller to handle it if we switch to proxy.
      // Wait, AdminCropPrices uses direct axios call, NOT the proxy.
      // I should probably switch this to use the proxy for consistency OR update the direct call.
      // The user said "remove the demo key... whenever i open the page i need to see prices".
      // I will update the URL here to fetch more data.

      const dateObj = new Date();
      const day = String(dateObj.getDate()).padStart(2, '0');
      const month = String(dateObj.getMonth() + 1).padStart(2, '0');
      const year = dateObj.getFullYear();
      const formattedDate = `${day}/${month}/${year}`;

      const response = await axios.get(`https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key=${apiKey}&format=json&limit=2000&filters[arrival_date]=${formattedDate}`);

      if (response.data && response.data.records) {
        // Client-side sort by date descending just in case API doesn't order them
        const sorted = response.data.records.sort((a: any, b: any) => {
          return new Date(b.arrival_date).getTime() - new Date(a.arrival_date).getTime();
        });
        setData(sorted);
      } else {
        setError('No records found.');
      }
    } catch (err) {
      setError('Failed to fetch data.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-10 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">🌽 Real-time Mandi Prices</h1>
            <p className="text-gray-500 mt-1">Live data from data.gov.in (Agmarknet)</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={fetchData}
              disabled={loading}
              className="bg-green-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-6 border border-red-100 flex items-center gap-2">
            ⚠️ {error}
            <a
              href="https://data.gov.in/resource/current-daily-price-various-commodities-various-markets-mandi"
              target="_blank"
              rel="noreferrer"
              className="underline text-red-800 font-bold ml-2"
            >
              API Source
            </a>
          </div>
        )}

        {/* Search Bar */}
        <div className="mb-6 relative">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
            </svg>
          </div>
          <input
            type="text"
            placeholder="Search by Commodity, Market, District or State..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full p-4 pl-10 text-sm text-gray-900 border border-gray-200 rounded-xl bg-white shadow-sm focus:ring-green-500 focus:border-green-500 outline-none"
          />
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">State / District</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Market</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Compodity</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Min (₹/kg)</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Max (₹/kg)</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Modal (₹/kg)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {/* Filter Logic */}
                {data.filter(item => {
                  const searchLower = searchTerm.toLowerCase();
                  return (
                    !searchTerm ||
                    item.state.toLowerCase().includes(searchLower) ||
                    item.district.toLowerCase().includes(searchLower) ||
                    item.market.toLowerCase().includes(searchLower) ||
                    item.commodity.toLowerCase().includes(searchLower) ||
                    item.variety.toLowerCase().includes(searchLower)
                  );
                }).length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                      {loading ? 'Loading market data...' : 'No data found matching your search.'}
                    </td>
                  </tr>
                ) : (
                  data.filter(item => {
                    const searchLower = searchTerm.toLowerCase();
                    return (
                      !searchTerm ||
                      item.state.toLowerCase().includes(searchLower) ||
                      item.district.toLowerCase().includes(searchLower) ||
                      item.market.toLowerCase().includes(searchLower) ||
                      item.commodity.toLowerCase().includes(searchLower) ||
                      item.variety.toLowerCase().includes(searchLower)
                    );
                  }).map((item, index) => (
                    <tr key={index} className="hover:bg-green-50/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-gray-800">{item.state}</div>
                        <div className="text-xs text-gray-500">{item.district}</div>
                      </td>
                      <td className="px-6 py-4 text-gray-700 font-medium">{item.market}</td>
                      <td className="px-6 py-4">
                        <span className="bg-green-100 text-green-800 px-2 py-1 rounded-lg text-xs font-bold uppercase">
                          {item.commodity}
                        </span>
                        <div className="text-xs text-gray-500 mt-1">{item.variety}</div>
                      </td>
                      <td className="px-6 py-4 text-gray-600 text-sm">{item.arrival_date}</td>
                      <td className="px-6 py-4 text-gray-700 text-right font-medium">₹{(Number(item.min_price) / 100).toFixed(2)}</td>
                      <td className="px-6 py-4 text-gray-700 text-right font-medium">₹{(Number(item.max_price) / 100).toFixed(2)}</td>
                      <td className="px-6 py-4 text-green-700 text-right font-bold text-lg">₹{(Number(item.modal_price) / 100).toFixed(2)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminCropPrices;
