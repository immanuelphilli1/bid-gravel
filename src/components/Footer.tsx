import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function Footer() {
  const { user } = useAuth();

  return (
    <footer className="bg-gray-900 text-gray-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link to="/" className="text-xl font-bold text-white hover:text-blue-400 transition-colors">
              BidGravel
            </Link>
            <p className="mt-3 text-sm text-gray-400 max-w-xs">
              Your simple place to buy and sell. List, bid, and win—fair and transparent.
            </p>
          </div>

          {/* Browse */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Explore
            </h3>
            <ul className="space-y-3">
              <li>
                <Link to="/auctions" className="text-sm hover:text-white focus:outline-none focus:text-white transition-colors">
                  Browse auctions
                </Link>
              </li>
              <li>
                <Link to="/auctions?status=active" className="text-sm hover:text-white focus:outline-none focus:text-white transition-colors">
                  Active auctions
                </Link>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Account
            </h3>
            <ul className="space-y-3">
              {user ? (
                <>
                  <li>
                    <Link to="/me/auctions" className="text-sm hover:text-white focus:outline-none focus:text-white transition-colors">
                      My auctions
                    </Link>
                  </li>
                  <li>
                    <Link to="/auctions/new" className="text-sm hover:text-white focus:outline-none focus:text-white transition-colors">
                      Create auction
                    </Link>
                  </li>
                  <li>
                    <Link to="/me/profile" className="text-sm hover:text-white focus:outline-none focus:text-white transition-colors">
                      Profile
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link to="/login" className="text-sm hover:text-white focus:outline-none focus:text-white transition-colors">
                      Log in
                    </Link>
                  </li>
                  <li>
                    <Link to="/register" className="text-sm hover:text-white focus:outline-none focus:text-white transition-colors">
                      Sign up
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* About */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              About
            </h3>
            <p className="text-sm text-gray-400 max-w-xs">
              BidGravel is a minimal, production-ready auction app. List items, place bids, and manage your auctions in one place.
            </p>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-gray-800 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} BidGravel. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-sm">
            <Link to="/auctions" className="text-gray-500 hover:text-gray-300 focus:outline-none focus:text-white transition-colors">
              Auctions
            </Link>
            <Link to="/" className="text-gray-500 hover:text-gray-300 focus:outline-none focus:text-white transition-colors">
              Home
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
