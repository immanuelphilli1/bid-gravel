import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, API_BASE_URL } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';

interface Auction {
  id: string;
  title: string;
  description: string;
  images: string[];
  currentPrice: number;
  endTime: string;
  status: string;
  seller: { name: string };
}

function AuctionCardSkeleton() {
  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden animate-pulse">
      <div className="w-full h-48 bg-gray-200" />
      <div className="p-4 space-y-3">
        <div className="h-5 bg-gray-200 rounded w-3/4" />
        <div className="h-4 bg-gray-100 rounded w-full" />
        <div className="h-4 bg-gray-100 rounded w-2/3" />
        <div className="flex justify-between pt-2">
          <div className="h-6 bg-gray-200 rounded w-20" />
          <div className="h-5 bg-gray-100 rounded w-16" />
        </div>
      </div>
    </div>
  );
}

function AuctionCard({
  auction,
  variant,
  imageBaseUrl,
}: {
  auction: Auction;
  variant: 'ending-soon' | 'featured';
  imageBaseUrl: string;
}) {
  const imageUrl =
    auction.images?.[0] ? `${imageBaseUrl}${auction.images[0]}` : null;
  const timeLabel = formatTimeRemaining(auction.endTime);
  const isEnded = timeLabel === 'Ended';

  return (
    <Link
      to={`/auctions/${auction.id}`}
      className="group block bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-200 border border-gray-100 hover:border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
    >
      <div className="relative aspect-4/3 bg-gray-100 overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={auction.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center text-gray-400"
            aria-hidden
          >
            <svg
              className="w-16 h-16"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 4h16v16H4z"
              />
            </svg>
          </div>
        )}
        {variant === 'ending-soon' && !isEnded && (
          <span className="absolute top-3 right-3 px-2.5 py-1 text-xs font-semibold text-white bg-red-500 rounded-full shadow">
            Ending soon
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-lg text-gray-900 mb-1 truncate group-hover:text-blue-600 transition-colors">
          {auction.title}
        </h3>
        {auction.seller?.name && (
          <p className="text-sm text-gray-500 mb-2">by {auction.seller.name}</p>
        )}
        <p className="text-gray-600 text-sm mb-3 line-clamp-2 min-h-10">
          {auction.description || 'No description'}
        </p>
        <div className="flex justify-between items-center">
          <span className="text-lg font-bold text-blue-600">
            ${auction.currentPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </span>
          <span
            className={`text-sm font-medium ${
              isEnded ? 'text-gray-500' : 'text-amber-600'
            }`}
          >
            {timeLabel}
          </span>
        </div>
      </div>
    </Link>
  );
}

function formatTimeRemaining(endTime: string): string {
  const now = new Date();
  const end = new Date(endTime);
  const diff = end.getTime() - now.getTime();

  if (diff <= 0) return 'Ended';

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  if (hours >= 24) {
    const days = Math.floor(hours / 24);
    const remainingHours = hours % 24;
    if (remainingHours > 0) return `${days}d ${remainingHours}h left`;
    return `${days}d left`;
  }
  if (hours > 0) return `${hours}h ${minutes}m left`;
  return `${minutes}m left`;
}

export function Home() {
  const { user } = useAuth();
  const [featured, setFeatured] = useState<Auction[]>([]);
  const [endingSoon, setEndingSoon] = useState<Auction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.getFeaturedAuctions(), api.getEndingSoonAuctions()])
      .then(([featuredData, endingSoonData]) => {
        setFeatured(featuredData ?? []);
        setEndingSoon(endingSoonData ?? []);
        setError(null);
      })
      .catch((err) => {
        console.error(err);
        setError('Unable to load auctions. Please try again later.');
      })
      .finally(() => setLoading(false));
  }, []);

  const hasAuctions = featured.length > 0 || endingSoon.length > 0;

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="text-center mb-12">
          <div className="h-10 bg-gray-200 rounded w-64 mx-auto mb-4 animate-pulse" />
          <div className="h-5 bg-gray-100 rounded w-96 max-w-full mx-auto animate-pulse" />
        </div>
        <div className="mb-10">
          <div className="h-7 bg-gray-200 rounded w-40 mb-6 animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <AuctionCardSkeleton key={i} />
            ))}
          </div>
        </div>
        <div>
          <div className="h-7 bg-gray-200 rounded w-48 mb-6 animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <AuctionCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Hero with image */}
      <section className="relative rounded-2xl overflow-hidden mb-12 sm:mb-16 shadow-xl">
        <div className="absolute inset-0 bg-linear-to-br from-blue-900/90 via-blue-800/80 to-slate-900/90 z-10" />
        <img
          src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200&q=80"
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="relative z-20 text-center px-6 py-16 sm:py-20 lg:py-24">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-3 drop-shadow-sm">
            {user ? (
              <>Welcome back, {user.name}</>
            ) : (
              <>Welcome to BidGravel</>
            )}
          </h1>
          <p className="text-lg sm:text-xl text-blue-100 max-w-2xl mx-auto mb-8">
            {user
              ? 'Discover auctions or list your own items.'
              : 'Discover amazing items up for auction. Sign in to bid or sell.'}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/auctions"
              className="inline-flex items-center justify-center px-6 py-3 text-base font-medium text-blue-700 bg-white rounded-lg hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-blue-800 transition-colors shadow-lg"
            >
              Browse all auctions
            </Link>
            {user && (
              <Link
                to="/auctions/new"
                className="inline-flex items-center justify-center px-6 py-3 text-base font-medium text-white border-2 border-white rounded-lg hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-blue-800 transition-colors"
              >
                Create auction
              </Link>
            )}
            {!user && (
              <Link
                to="/register"
                className="inline-flex items-center justify-center px-6 py-3 text-base font-medium text-white border-2 border-white rounded-lg hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-blue-800 transition-colors"
              >
                Sign up to get started
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* About / Write-up */}
      <section className="mb-16 sm:mb-20">
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
          <div className="grid lg:grid-cols-2 gap-0">
            <div className="relative aspect-4/3 lg:aspect-auto lg:min-h-80 order-2 lg:order-1">
              <img
                src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&q=80"
                alt="Bid and sell with confidence on BidGravel"
                className="absolute inset-0 w-full h-full object-cover"
              />
            </div>
            <div className="p-8 sm:p-10 lg:p-12 flex flex-col justify-center order-1 lg:order-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
                Why BidGravel?
              </h2>
              <p className="text-gray-600 mb-4 leading-relaxed">
                BidGravel is your simple, trustworthy place to buy and sell. List items in minutes, set your starting price and duration, and let bidders compete—no complicated fees or hidden rules. Whether you're clearing out the garage or hunting for a deal, everything stays transparent and fair.
              </p>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Create an account to start bidding or selling. Upload up to five photos per auction, watch your listings until they end, and manage your active auctions and bids from one dashboard. It's auctioning made straightforward.
              </p>
              <Link
                to="/auctions"
                className="inline-flex items-center text-blue-600 font-medium hover:text-blue-700 focus:outline-none focus:underline"
              >
                Explore auctions
                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div
          className="mb-8 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-center"
          role="alert"
        >
          {error}
        </div>
      )}

      {!hasAuctions && !error && (
        <section className="text-center py-16 px-4 bg-gray-50 rounded-2xl border border-gray-100">
          <div className="max-w-md mx-auto">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
              <svg
                className="w-10 h-10"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              No auctions yet
            </h2>
            <p className="text-gray-600 mb-6">
              {user
                ? 'Be the first to list an item. Create an auction and start receiving bids.'
                : 'Register or sign in to create the first auction.'}
            </p>
            {user ? (
              <Link
                to="/auctions/new"
                className="inline-flex items-center justify-center px-6 py-3 text-base font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Create your first auction
              </Link>
            ) : (
              <Link
                to="/register"
                className="inline-flex items-center justify-center px-6 py-3 text-base font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Sign up
              </Link>
            )}
          </div>
        </section>
      )}

      {endingSoon.length > 0 && (
        <section className="mb-12">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Ending soon
            </h2>
            <Link
              to="/auctions"
              className="text-sm font-medium text-blue-600 hover:text-blue-700 focus:outline-none focus:underline"
            >
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {endingSoon.map((auction) => (
              <AuctionCard
                key={auction.id}
                auction={auction}
                variant="ending-soon"
                imageBaseUrl={API_BASE_URL}
              />
            ))}
          </div>
        </section>
      )}

      {featured.length > 0 && (
        <section>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Featured auctions
            </h2>
            <Link
              to="/auctions"
              className="text-sm font-medium text-blue-600 hover:text-blue-700 focus:outline-none focus:underline"
            >
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map((auction) => (
              <AuctionCard
                key={auction.id}
                auction={auction}
                variant="featured"
                imageBaseUrl={API_BASE_URL}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
