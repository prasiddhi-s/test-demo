import React, { useState, useEffect } from 'react';
import API from '../api';
import { useTranslation } from 'react-i18next';
import PriceTrendChart from '../components/PriceTrendChart';

interface PendingListing {
  _id: string;
  title: string;
  cropType: string;
  quantity: number;
  unit: string;
  images: string[];
  suggestedPrice: number;
  qualityScore: number;
  qualityLabel?: string;
  farmerId: { name: string; email: string };
  status: string;
  createdAt: string;
}

const AdminDashboard: React.FC = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'prices' | 'approvals'>('prices');

  // Price Management State
  const [cropName, setCropName] = useState('Tomato');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [avgPrice, setAvgPrice] = useState('');
  const [priceHistory, setPriceHistory] = useState([]);
  const [priceMsg, setPriceMsg] = useState('');

  // Approval State
  const [pendingListings, setPendingListings] = useState<PendingListing[]>([]);
  const [approvalMsg, setApprovalMsg] = useState('');
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [newPrice, setNewPrice] = useState('');

  const CROPS = ['Tomato', 'Potato', 'Onion', 'Carrot', 'Spinach', 'Banana', 'Apple', 'Orange', 'Mango', 'Grapes'];

  useEffect(() => {
    if (activeTab === 'prices') {
      fetchPriceHistory();
    } else {
      fetchPendingListings();
    }
  }, [activeTab, cropName]);

  const fetchPriceHistory = async () => {
    try {
      const { data } = await API.get(`/api/admin/price-range/${cropName}`);
      setPriceHistory(data);
    } catch (e) {
      console.error(e);
    }
  };

  const submitPrice = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await API.post('/api/admin/price-range', {
        cropName,
        minPrice: Number(minPrice),
        maxPrice: Number(maxPrice),
        avgPrice: Number(avgPrice)
      });
      setPriceMsg('Price updated successfully');
      fetchPriceHistory();
      setMinPrice(''); setMaxPrice(''); setAvgPrice('');
    } catch (e) {
      setPriceMsg('Failed to update price');
    }
  };

  const fetchPendingListings = async () => {
    try {
      const { data } = await API.get('/api/admin/pending-listings');
      setPendingListings(data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await API.patch(`/api/admin/approve/${id}`);
      setApprovalMsg('Listing approved');
      fetchPendingListings();
    } catch (e) {
      setApprovalMsg('Action failed');
    }
  };

  const handleReject = async (id: string) => {
    if (!window.confirm('Are you sure you want to reject this listing?')) return;
    try {
      await API.patch(`/api/admin/reject/${id}`);
      setApprovalMsg('Listing rejected');
      fetchPendingListings();
    } catch (e) {
      setApprovalMsg('Action failed');
    }
  };

  const handleInitialModify = (l: PendingListing) => {
    setEditingPriceId(l._id);
    setNewPrice(String(l.suggestedPrice));
  };

  const saveModifiedPrice = async (id: string) => {
    try {
      await API.patch(`/api/admin/modify-price/${id}`, { suggestedPrice: Number(newPrice) });
      setEditingPriceId(null);
      fetchPendingListings();
    } catch (e) {
      alert('Failed to update price');
    }
  };

  return (
    <div className="min-h-full bg-gray-50 pb-10 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Admin Dashboard</h1>

        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setActiveTab('prices')}
            className={`px-6 py-3 rounded-xl font-bold transition-all ${activeTab === 'prices'
              ? 'bg-green-600 text-white shadow-lg shadow-green-200'
              : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
          >
            💰 Price Management
          </button>
          <button
            onClick={() => setActiveTab('approvals')}
            className={`px-6 py-3 rounded-xl font-bold transition-all ${activeTab === 'approvals'
              ? 'bg-green-600 text-white shadow-lg shadow-green-200'
              : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
          >
            ✅ Pending Approvals
            {pendingListings.length > 0 && (
              <span className="ml-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">{pendingListings.length}</span>
            )}
          </button>
        </div>

        {activeTab === 'prices' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-fit">
              <h2 className="text-xl font-bold mb-6 text-gray-800">Set Daily Price</h2>
              <form onSubmit={submitPrice} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-500 mb-1">Crop</label>
                  <select
                    value={cropName}
                    onChange={e => setCropName(e.target.value)}
                    className="w-full p-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-green-400"
                  >
                    {CROPS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-500 mb-1">Min Price (₹)</label>
                  <input
                    type="number"
                    value={minPrice}
                    onChange={e => setMinPrice(e.target.value)}
                    className="w-full p-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-green-400"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-500 mb-1">Max Price (₹)</label>
                  <input
                    type="number"
                    value={maxPrice}
                    onChange={e => setMaxPrice(e.target.value)}
                    className="w-full p-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-green-400"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-500 mb-1">Avg Price (₹)</label>
                  <input
                    type="number"
                    value={avgPrice}
                    onChange={e => setAvgPrice(e.target.value)}
                    className="w-full p-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-green-400"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-colors"
                >
                  Update Price
                </button>
                {priceMsg && <p className="text-center text-sm text-green-600 mt-2">{priceMsg}</p>}
              </form>
            </div>

            <div className="lg:col-span-2">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
                <h2 className="text-xl font-bold mb-4 text-gray-800">{cropName} Price Trend</h2>
                <PriceTrendChart data={priceHistory} />
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <h3 className="font-bold text-gray-700 mb-4">Historical Records</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-gray-100 text-gray-400 text-sm">
                        <th className="pb-3 pl-2">Date</th>
                        <th className="pb-3">Min</th>
                        <th className="pb-3">Max</th>
                        <th className="pb-3">Avg</th>
                      </tr>
                    </thead>
                    <tbody>
                      {priceHistory.map((p: any) => (
                        <tr key={p._id} className="border-b border-gray-50 last:border-0 hover:bg-green-50/50 transition-colors">
                          <td className="py-3 pl-2 text-gray-600 font-medium">
                            {new Date(p.date).toLocaleDateString()}
                          </td>
                          <td className="py-3 text-gray-600">₹{p.minPrice}</td>
                          <td className="py-3 text-gray-600">₹{p.maxPrice}</td>
                          <td className="py-3 font-bold text-green-700">₹{p.avgPrice}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'approvals' && (
          <div className="space-y-6">
            {pendingListings.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-3xl shadow-sm">
                <div className="text-5xl mb-4">✨</div>
                <h3 className="text-xl font-bold text-gray-600">No pending listings</h3>
                <p className="text-gray-400">All caught up!</p>
              </div>
            ) : (
              pendingListings.map(listing => (
                <div key={listing._id} className="bg-white p-6 rounded-3xl shadow-sm border border-green-100 flex flex-col md:flex-row gap-6">
                  <div className="w-full md:w-1/3">
                    <img
                      src={listing.images[0] || ''}
                      alt={listing.title}
                      className="w-full h-64 object-cover rounded-2xl bg-gray-100"
                    />
                  </div>
                  <div className="w-full md:w-2/3 space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                          {listing.cropType}
                        </span>
                        <h3 className="text-2xl font-bold text-gray-900 mt-2">{listing.title}</h3>
                        <p className="text-gray-500 text-sm">by {listing.farmerId?.name} • {new Date(listing.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-gray-400">Quality Score</div>
                        {listing.qualityScore > 0 ? (
                          <>
                            <div className={`text-2xl font-bold ${listing.qualityScore > 80 ? 'text-green-600' :
                              listing.qualityScore > 50 ? 'text-yellow-600' : 'text-red-600'
                              }`}>
                              {Math.round(listing.qualityScore)}%
                            </div>
                            {listing.qualityLabel && (
                              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                                listing.qualityLabel === 'Fresh' ? 'bg-green-100 text-green-700'
                                : listing.qualityLabel === 'Good' ? 'bg-yellow-100 text-yellow-700'
                                : 'bg-red-100 text-red-700'
                              }`}>
                                {listing.qualityLabel === 'Fresh' ? '✅' : listing.qualityLabel === 'Good' ? '⚠️' : '🚫'} {listing.qualityLabel}
                              </span>
                            )}
                          </>
                        ) : (
                          <div className="text-lg font-bold text-gray-400">N/A</div>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl">
                      <div>
                        <div className="text-xs text-gray-400 uppercase font-bold">Quantity</div>
                        <div className="font-medium">{listing.quantity} {listing.unit}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-400 uppercase font-bold">Suggested Price</div>
                        {editingPriceId === listing._id ? (
                          <div className="flex gap-2 items-center mt-1">
                            <input
                              type="number"
                              value={newPrice}
                              onChange={e => setNewPrice(e.target.value)}
                              className="w-24 p-1 rounded border border-gray-300"
                            />
                            <button onClick={() => saveModifiedPrice(listing._id)} className="text-xs bg-green-600 text-white px-2 py-1 rounded">Save</button>
                            <button onClick={() => setEditingPriceId(null)} className="text-xs text-gray-500">Cancel</button>
                          </div>
                        ) : (
                          <div>
                            <div className="font-bold text-green-700 text-lg flex items-center gap-2">
                              ₹{listing.suggestedPrice} <span className="text-xs text-gray-500 font-normal">(Total)</span>
                              <button onClick={() => handleInitialModify(listing)} className="text-xs text-blue-600 underline font-normal">Edit</button>
                            </div>
                            <div className="text-xs text-gray-500 font-medium">
                              (₹{(listing.suggestedPrice / listing.quantity).toFixed(2)} / {listing.unit})
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                      <button
                        onClick={() => handleApprove(listing._id)}
                        className="flex-1 bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition"
                      >
                        Approve Listing
                      </button>
                      <button
                        onClick={() => handleReject(listing._id)}
                        className="flex-1 bg-red-50 text-red-600 py-3 rounded-xl font-bold hover:bg-red-100 transition"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
