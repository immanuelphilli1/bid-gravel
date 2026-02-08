import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';

interface Auction {
  id: string;
  title: string;
  description: string;
  images: string[];
  currentPrice: number;
  startingPrice: number;
  minIncrement: number;
  endTime: string;
  status: string;
  category: string;
  seller: { id: string; name: string };
  bids: Array<{
    id: string;
    amount: number;
    createdAt: string;
    bidder: { id: string; name: string };
  }>;
}

export function AuctionDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [auction, setAuction] = useState<Auction | null>(null);
  const [loading, setLoading] = useState(true);
  const [bidAmount, setBidAmount] = useState('');
  const [bidding, setBidding] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState('');

  useEffect(() => {
    if (id) {
      loadAuction();
      // Poll for updates every 5 seconds
      const interval = setInterval(loadAuction, 5000);
      return () => clearInterval(interval);
    }
  }, [id]);

  useEffect(() => {
    if (auction) {
      const updateTimer = () => {
        const now = new Date();
        const end = new Date(auction.endTime);
        const diff = end.getTime() - now.getTime();

        if (diff <= 0) {
          setTimeRemaining('Ended');
          return;
        }

        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        if (hours > 0) {
          setTimeRemaining(`${hours}h ${minutes}m ${seconds}s`);
        } else if (minutes > 0) {
          setTimeRemaining(`${minutes}m ${seconds}s`);
        } else {
          setTimeRemaining(`${seconds}s`);
        }
      };

      updateTimer();
      const timer = setInterval(updateTimer, 1000);
      return () => clearInterval(timer);
    }
  }, [auction]);

  const loadAuction = async () => {
    if (!id) return;
    try {
      const data = await api.getAuction(id);
      setAuction(data);
      if (data.currentPrice) {
        setBidAmount((data.currentPrice + data.minIncrement).toFixed(2));
      }
    } catch (error: any) {
      console.error('Failed to load auction:', error);
      if (error.statusCode === 404) {
        navigate('/auctions');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !user) return;

    setBidding(true);
    try {
      await api.createBid(id, parseFloat(bidAmount));
      await loadAuction();
      setBidAmount('');
    } catch (error: any) {
      alert(error.message || 'Failed to place bid');
    } finally {
      setBidding(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  if (!auction) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center">Auction not found</div>
      </div>
    );
  }

  const canBid =
    user &&
    auction.status === 'active' &&
    user.id !== auction.seller.id &&
    new Date(auction.endTime) > new Date();
  const minBid = auction.currentPrice + auction.minIncrement;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Images */}
        <div>
          {auction.images && auction.images.length > 0 ? (
            <div className="space-y-4">
              <img
                src={`http://localhost:3000${auction.images[0]}`}
                alt={auction.title}
                className="w-full h-96 object-cover rounded-lg"
              />
              {auction.images.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {auction.images.slice(1).map((img, idx) => (
                    <img
                      key={idx}
                      src={`http://localhost:3000${img}`}
                      alt={`${auction.title} ${idx + 2}`}
                      className="w-full h-24 object-cover rounded"
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="w-full h-96 bg-gray-200 rounded-lg flex items-center justify-center">
              No image
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {auction.title}
          </h1>
          <div className="mb-4">
            <span
              className={`px-3 py-1 rounded-full text-sm ${
                auction.status === 'active'
                  ? 'bg-green-100 text-green-800'
                  : 'bg-gray-100 text-gray-800'
              }`}
            >
              {auction.status === 'active' ? 'Active' : 'Ended'}
            </span>
            <span className="ml-2 text-gray-600">Category: {auction.category}</span>
          </div>

          <div className="mb-6 p-4 bg-blue-50 rounded-lg">
            <div className="text-sm text-gray-600 mb-1">Current Price</div>
            <div className="text-3xl font-bold text-blue-600">
              ${auction.currentPrice.toFixed(2)}
            </div>
            {auction.status === 'active' && (
              <div className="mt-2 text-sm text-gray-600">
                Time remaining: <span className="font-semibold">{timeRemaining}</span>
              </div>
            )}
          </div>

          {canBid && (
            <form onSubmit={handleBid} className="mb-6 p-4 border rounded-lg">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Bid (Minimum: ${minBid.toFixed(2)})
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  step="0.01"
                  min={minBid}
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  className="flex-1 px-4 py-2 border rounded-md"
                  required
                />
                <button
                  type="submit"
                  disabled={bidding || parseFloat(bidAmount) < minBid}
                  className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  {bidding ? 'Placing...' : 'Place Bid'}
                </button>
              </div>
            </form>
          )}

          {!user && auction.status === 'active' && (
            <div className="mb-6 p-4 bg-yellow-50 rounded-lg text-sm text-yellow-800">
              Please log in to place a bid
            </div>
          )}

          {user && user.id === auction.seller.id && (
            <div className="mb-6 p-4 bg-gray-50 rounded-lg text-sm text-gray-600">
              This is your auction. You cannot bid on it.
            </div>
          )}

          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-2">Description</h2>
            <p className="text-gray-700 whitespace-pre-wrap">
              {auction.description}
            </p>
          </div>

          <div className="text-sm text-gray-600">
            <p>Seller: {auction.seller.name}</p>
            <p>Starting Price: ${auction.startingPrice.toFixed(2)}</p>
            <p>Minimum Increment: ${auction.minIncrement.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* Bids History */}
      <div className="mt-8">
        <h2 className="text-2xl font-semibold mb-4">Bid History</h2>
        {auction.bids.length === 0 ? (
          <p className="text-gray-600">No bids yet</p>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Bidder
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Time
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {auction.bids.map((bid) => (
                  <tr key={bid.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {bid.bidder.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">
                      ${bid.amount.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(bid.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
