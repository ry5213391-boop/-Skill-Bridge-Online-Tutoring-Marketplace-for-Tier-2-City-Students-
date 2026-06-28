import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Search, SlidersHorizontal, MapPin, IndianRupee, Star, StarOff } from 'lucide-react';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filter States
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [subject, setSubject] = useState(searchParams.get('subject') || '');
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [rating, setRating] = useState('');
  const [sort, setSort] = useState('');

  const fetchFilteredTutors = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (subject) params.subject = subject;
      if (city) params.city = city;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;
      if (rating) params.rating = rating;
      if (sort) params.sort = sort;

      const res = await axios.get('/tutors', { params });
      setTutors(res.data.tutors);
    } catch (err) {
      console.error('Error fetching filtered tutors:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFilteredTutors();
  }, [searchParams]);

  const handleApplyFilters = (e) => {
    e.preventDefault();
    const newParams = {};
    if (search) newParams.search = search;
    if (subject) newParams.subject = subject;
    if (city) newParams.city = city;
    if (minPrice) newParams.minPrice = minPrice;
    if (maxPrice) newParams.maxPrice = maxPrice;
    if (rating) newParams.rating = rating;
    if (sort) newParams.sort = sort;
    setSearchParams(newParams);
  };

  const handleClearFilters = () => {
    setSearch('');
    setSubject('');
    setCity('');
    setMinPrice('');
    setMaxPrice('');
    setRating('');
    setSort('');
    setSearchParams({});
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white py-12 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Filters Sidebar */}
        <div className="lg:col-span-1 glass-panel p-6 rounded-2xl h-fit space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-white/5">
            <h3 className="font-bold text-lg flex items-center space-x-2">
              <SlidersHorizontal className="w-5 h-5 text-blue-500" />
              <span>Filters</span>
            </h3>
            <button onClick={handleClearFilters} className="text-xs text-gray-400 hover:text-white transition">Clear All</button>
          </div>

          <form onSubmit={handleApplyFilters} className="space-y-4">
            {/* Search query */}
            <div className="space-y-1">
              <label className="text-xs text-gray-400">Search Name/Keywords</label>
              <div className="flex items-center glass-input px-3 py-2 rounded-lg">
                <Search className="w-4 h-4 text-gray-500 mr-2" />
                <input
                  type="text"
                  placeholder="E.g. Kumar..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="bg-transparent border-0 outline-none text-sm w-full"
                />
              </div>
            </div>

            {/* Subject */}
            <div className="space-y-1">
              <label className="text-xs text-gray-400">Subject</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full glass-input px-3 py-2.5 rounded-lg text-sm"
              >
                <option value="">All Subjects</option>
                <option value="Mathematics">Mathematics</option>
                <option value="Physics">Physics</option>
                <option value="Chemistry">Chemistry</option>
                <option value="Computer Science">Computer Science</option>
                <option value="UPSC">UPSC Prep</option>
                <option value="JEE">JEE Prep</option>
                <option value="NEET">NEET Prep</option>
              </select>
            </div>

            {/* City */}
            <div className="space-y-1">
              <label className="text-xs text-gray-400">City / Location</label>
              <input
                type="text"
                placeholder="E.g. Patna, Lucknow..."
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full glass-input px-3 py-2.5 rounded-lg text-sm"
              />
            </div>

            {/* Price Range */}
            <div className="space-y-1">
              <label className="text-xs text-gray-400 font-medium">Hourly Budget (₹)</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full glass-input px-3 py-2 rounded-lg text-sm"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full glass-input px-3 py-2 rounded-lg text-sm"
                />
              </div>
            </div>

            {/* Min Rating */}
            <div className="space-y-1">
              <label className="text-xs text-gray-400">Minimum Rating</label>
              <select
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="w-full glass-input px-3 py-2.5 rounded-lg text-sm"
              >
                <option value="">Any Rating</option>
                <option value="4">4.0 ★ & above</option>
                <option value="4.5">4.5 ★ & above</option>
                <option value="5">5.0 ★ (Perfect score)</option>
              </select>
            </div>

            {/* Sorting */}
            <div className="space-y-1">
              <label className="text-xs text-gray-400">Sort By</label>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="w-full glass-input px-3 py-2.5 rounded-lg text-sm"
              >
                <option value="">Latest Profiles</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>

            <button type="submit" className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 font-medium text-sm transition">
              Apply Filters
            </button>
          </form>
        </div>

        {/* Results Section */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">Search Results ({tutors.length})</h2>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((s) => (
                <div key={s} className="glass-panel p-6 rounded-2xl h-40 shimmer-loader" />
              ))}
            </div>
          ) : tutors.length === 0 ? (
            <div className="glass-panel p-12 text-center rounded-2xl space-y-4">
              <p className="text-gray-400">No matching verified tutors found.</p>
              <button onClick={handleClearFilters} className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition text-sm">
                Reset Search Filters
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {tutors.map((tutor) => (
                <div key={tutor._id} className="glass-card p-6 rounded-2xl flex flex-col md:flex-row justify-between gap-6">
                  
                  {/* Left: Info */}
                  <div className="flex gap-4 items-start">
                    <img
                      src={tutor.userId?.avatar}
                      alt={tutor.userId?.name}
                      className="w-16 h-16 rounded-full border border-purple-500/30 object-cover flex-shrink-0"
                    />
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2 flex-wrap">
                        <h3 className="text-lg font-bold text-white">{tutor.userId?.name}</h3>
                        {tutor.badges.map((badge, idx) => (
                          <span key={idx} className="px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/30 text-[10px] text-blue-400 font-semibold">{badge}</span>
                        ))}
                      </div>

                      <div className="flex items-center space-x-4 text-xs text-gray-400 flex-wrap">
                        <span className="flex items-center space-x-1">
                          <MapPin className="w-3.5 h-3.5 text-red-500" />
                          <span>{tutor.userId?.city}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                          <span>{tutor.ratings.average || '0.0'} ({tutor.ratings.count} reviews)</span>
                        </span>
                      </div>

                      <p className="text-sm text-gray-300 line-clamp-2 leading-relaxed max-w-xl">{tutor.bio}</p>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {tutor.subjects.map((sub, idx) => (
                          <span key={idx} className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-xs text-gray-400">{sub}</span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right: Pricing & CTA */}
                  <div className="flex flex-col justify-between items-end md:text-right border-t md:border-t-0 border-white/5 pt-4 md:pt-0">
                    <div className="space-y-1">
                      <p className="text-xs text-gray-400">Hourly Rate</p>
                      <p className="text-2xl font-black text-blue-400 flex items-center justify-end">
                        <IndianRupee className="w-5 h-5" />
                        <span>{tutor.hourlyRate}</span>
                      </p>
                      <p className="text-[10px] text-gray-500">Subject to standard package discount</p>
                    </div>

                    <Link to={`/tutor/${tutor.userId?._id}`} className="w-full md:w-auto px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm text-center shadow-lg transition">
                      View Profile
                    </Link>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
