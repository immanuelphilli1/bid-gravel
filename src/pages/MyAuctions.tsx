import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';

interface Auction {
  id: string;
  title: string;
  description: string;
  images: string[];
  currentPrice: number;
  endTime: string;
  status: string;
  seller: { name: string };
  bids: Array<{
    bidder: { name: string };
  }>;
}

export function MyAuctions() {
  const [selling, setSelling] = useState<Auction[]>([]);
  const [bidding, setBidding] = useState<Auction[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'selling' | 'bidding'>('selling');

  useEffect(() => {
    loadAuctions();
    // Poll for updates
    const interval = setInterval(loadAuctions, 10000);
    return () => clearInterval(interval);
  }, []);

  const loadAuctions = async () => {
    try {
      const [sellingData, biddingData] = await Promise.all([
        api.getMySellingAuctions(),
        api.getMyBiddingAuctions(),
      ]);
      setSelling(sellingData);
      setBidding(biddingData);
    } catch (error) {
      console.error('Failed to load auctions:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTimeRemaining = (endTime: string) => {
    const now = new Date();
    const end = new Date(endTime);
    const diff = end.getTime() - now.getTime();

    if (diff <= 0) return 'Ended';

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `${days}d`;
    }
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const auctions = activeTab === 'selling' ? selling : bidding;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">My Auctions</h1>

      <div className="mb-6 border-b">
        <div className="flex space-x-4">
          <button
            onClick={() => setActiveTab('selling')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'selling'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Selling ({selling.length})
          </button>
          <button
            onClick={() => setActiveTab('bidding')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'bidding'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Bidding ({bidding.length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : auctions.length === 0 ? (
        <div className="text-center py-12 text-gray-600">
          {activeTab === 'selling'
            ? "You haven't created any auctions yet."
            : "You haven't placed any bids yet."}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {auctions.map((auction) => (
            <Link
              key={auction.id}
              to={`/auctions/${auction.id}`}
              className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
            >
              {auction.images && auction.images.length > 0 && (
                <img
                  src={`http://localhost:3000${auction.images[0]}`}
                  alt={auction.title}
                  className="w-full h-48 object-cover"
                />
              )}
              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-lg truncate flex-1">
                    {auction.title}
                  </h3>
                  <span
                    className={`ml-2 px-2 py-1 text-xs rounded ${
                      auction.status === 'active'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {auction.status}
                  </span>
                </div>
                <p className="text-gray-600 text-sm mb-2 line-clamp-2">
                  {auction.description}
                </p>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-blue-600">
                    ${auction.currentPrice.toFixed(2)}
                  </span>
                  <span className="text-sm text-gray-500">
                    {formatTimeRemaining(auction.endTime)}
                  </span>
                </div>
                {activeTab === 'selling' && auction.bids.length > 0 && (
                  <div className="mt-2 text-xs text-gray-500">
                    Highest bidder: {auction.bids[0]?.bidder?.name || 'N/A'}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
