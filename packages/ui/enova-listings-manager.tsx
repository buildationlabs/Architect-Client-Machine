'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Search,
  Plus,
  Heart,
  MapPin,
  Clock,
  ArrowUpRight,
  TrendingUp,
  AlertCircle,
  ChevronDown,
  LayoutGrid,
  List,
  Map as MapIcon,
  Send,
  Eye,
  Calendar,
} from 'lucide-react';

interface EnovaListingsManagerProps {
  clientId?: 'demo-architect' | 'demo-loft';
}

interface ListingItem {
  id: string;
  title: string;
  address: string;
  price: string;
  priceRaw: number;
  specs: string;
  status: 'New' | 'Open house Sat' | 'Active' | 'Pending' | 'Expires in 3 days' | 'Commercial · lease';
  dom: number;
  matchedBuyers: number;
  image: string;
  favorites: number;
  tourRequests: number;
}

const LISTINGS_DATA: ListingItem[] = [
  {
    id: 'prop-1',
    title: '7 Marina Gate #1204',
    address: 'Waterfront terrace · 2 bd · 2 ba · 1,140 sf',
    price: '£689k',
    priceRaw: 689000,
    specs: '2 bd · 2 ba · 1,140 sf · £604/sf',
    status: 'New',
    dom: 4,
    matchedBuyers: 7,
    image: '/images/home/portfolio/home-portfolio-project-01.jpg',
    favorites: 21,
    tourRequests: 3,
  },
  {
    id: 'prop-2',
    title: '4128 Alder Court',
    address: 'Richmond Green villa · 4 bd · 3 ba · 2,680 sf',
    price: '£1.24M',
    priceRaw: 1240000,
    specs: '4 bd · 3 ba · 2,680 sf · £463/sf',
    status: 'Open house Sat',
    dom: 9,
    matchedBuyers: 9,
    image: '/images/home/portfolio/home-portfolio-project-02.jpg',
    favorites: 21,
    tourRequests: 5,
  },
  {
    id: 'prop-3',
    title: '212 Fern Ave',
    address: 'Canonbury townhouse · 4 bd · 3 ba · 2,240 sf',
    price: '£975k',
    priceRaw: 975000,
    specs: '4 bd · 3 ba · 2,240 sf · £435/sf',
    status: 'Active',
    dom: 12,
    matchedBuyers: 6,
    image: '/images/home/portfolio/home-portfolio-project-03.jpg',
    favorites: 21,
    tourRequests: 4,
  },
  {
    id: 'prop-4',
    title: '310 Crescent Way',
    address: 'Hampstead detached · 3 bd · 2.5 ba · 2,010 sf',
    price: '£895k',
    priceRaw: 895000,
    specs: '3 bd · 2.5 ba · 2,010 sf · Sold in 11 days',
    status: 'Pending',
    dom: 11,
    matchedBuyers: 7,
    image: '/images/home/portfolio/home-portfolio-project-04.jpg',
    favorites: 18,
    tourRequests: 2,
  },
  {
    id: 'prop-5',
    title: '17 Bellamy Road',
    address: 'Islington mews · 3 bd · 1.5 ba · 1,610 sf',
    price: '£438k',
    priceRaw: 438000,
    specs: '3 bd · 1.5 ba · 1,610 sf · £272/sf',
    status: 'Expires in 3 days',
    dom: 61,
    matchedBuyers: 4,
    image: '/images/home/about/home-about-courtyard-elevation.jpg',
    favorites: 14,
    tourRequests: 1,
  },
  {
    id: 'prop-6',
    title: '1400 Mercantile Blvd',
    address: 'Clerkenwell studio · 2,400 sf · Corner unit',
    price: '£38/sf',
    priceRaw: 91200,
    specs: 'Retail/Office · 2,400 sf · NNN lease',
    status: 'Commercial · lease',
    dom: 18,
    matchedBuyers: 5,
    image: '/images/home/services/home-services-architecture.jpg',
    favorites: 12,
    tourRequests: 6,
  },
  {
    id: 'prop-7',
    title: '88 Dockside Terrace',
    address: 'Limehouse loft · 3 bd · 2 ba · 1,820 sf',
    price: '£1.12M',
    priceRaw: 1120000,
    specs: '3 bd · 2 ba · 1,820 sf · £615/sf',
    status: 'Active',
    dom: 8,
    matchedBuyers: 8,
    image: '/images/home/hero/home-hero-secondary-pavilion.jpg',
    favorites: 24,
    tourRequests: 4,
  },
  {
    id: 'prop-8',
    title: '19 Bell Hollow Lane',
    address: 'Highbury terrace · 4 bd · 2.5 ba · 2,150 sf',
    price: '£918k',
    priceRaw: 918000,
    specs: '4 bd · 2.5 ba · 2,150 sf · School Catchment',
    status: 'Pending',
    dom: 14,
    matchedBuyers: 6,
    image: '/images/home/news/home-news-article-01.jpg',
    favorites: 19,
    tourRequests: 3,
  },
  {
    id: 'prop-9',
    title: "St. John's Penthouse Suite",
    address: 'Kensington mansard loft · 2 bd · 2 ba · 1,320 sf',
    price: '£750k',
    priceRaw: 750000,
    specs: '2 bd · 2 ba · 1,320 sf · Roof Terrace',
    status: 'New',
    dom: 2,
    matchedBuyers: 11,
    image: '/images/home/about/home-about-studio.jpg',
    favorites: 31,
    tourRequests: 7,
  },
];

export function EnovaListingsManager({ clientId = 'demo-architect' }: EnovaListingsManagerProps) {
  const [activeTab, setActiveTab] = useState<'All' | 'Active' | 'Pending' | 'Coming Soon'>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'table' | 'map'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [favoritesMap, setFavoritesMap] = useState<Record<string, boolean>>({
    'prop-1': true,
    'prop-2': true,
    'prop-3': true,
  });

  const toggleFavorite = (id: string) => {
    setFavoritesMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredListings = LISTINGS_DATA.filter((item) => {
    if (activeTab === 'Active' && item.status !== 'Active' && item.status !== 'New' && item.status !== 'Open house Sat') {
      return false;
    }
    if (activeTab === 'Pending' && item.status !== 'Pending') {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return item.title.toLowerCase().includes(q) || item.address.toLowerCase().includes(q);
    }
    return true;
  });

  const getStatusBadge = (status: ListingItem['status']) => {
    switch (status) {
      case 'New':
        return 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]';
      case 'Open house Sat':
        return 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]';
      case 'Active':
        return 'bg-[#F0FDF4] text-[#16A34A] border-[#BBF7D0]';
      case 'Pending':
        return 'bg-[#F3F4F6] text-[#6B7280] border-[#E5E7EB]';
      case 'Expires in 3 days':
        return 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]';
      case 'Commercial · lease':
        return 'bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="w-full bg-[#FAF9F5] text-[#141413] min-h-screen p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Top Breadcrumb & Live Feed Info */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E3DC] pb-4">
        <div className="flex items-center gap-3">
          <span className="w-3 h-3 rounded-full bg-[#10B981] animate-pulse" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#1E3832]">
            Enova &amp; Brickline • Multi-Listing Engine
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href={`/admin/leads?client=${clientId}`}
            className="text-xs font-semibold text-[#57554F] hover:text-[#141413] flex items-center gap-1"
          >
            <span>Lead Pipeline</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <span className="text-[#E5E3DC]">|</span>
          <Link
            href={`/admin/dashboard?client=${clientId}`}
            className="text-xs font-semibold text-[#57554F] hover:text-[#141413]"
          >
            Dashboard
          </Link>
        </div>
      </div>

      {/* Main Title & Sub-Metrics Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] shadow-sm">
        <div className="space-y-2">
          <div className="flex flex-wrap items-baseline gap-3">
            <h1 className="font-sans text-3xl sm:text-4xl font-extrabold text-[#141413] tracking-tight">
              34 listings.
            </h1>
            <span className="font-serif italic text-2xl sm:text-3xl text-[#1E3832]">
              £24.8M on the market.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#57554F] pt-1">
            <span className="px-2.5 py-1 rounded-full bg-[#FAF9F5] border border-[#E5E3DC]">
              <strong>34</strong> active · £24.8M
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#059669] font-bold">
              6 new this month
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#EFF6FF] text-[#2563EB] font-bold">
              23 avg DOM
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#FEF2F2] text-[#DC2626] font-bold">
              3 need attention
            </span>
          </div>
        </div>

        {/* View Switches & Add Button */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center rounded-full border border-[#E5E3DC] bg-[#FAF9F5] p-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'grid' ? 'bg-white text-[#141413] shadow-xs' : 'text-[#57554F]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'table' ? 'bg-white text-[#141413] shadow-xs' : 'text-[#57554F]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'map' ? 'bg-white text-[#141413] shadow-xs' : 'text-[#57554F]'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>Map</span>
            </button>
          </div>

          <button
            type="button"
            className="px-5 py-2.5 rounded-full bg-[#141413] text-white text-xs font-bold flex items-center gap-2 hover:bg-[#1E3832] transition-colors cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Listing</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs Bar (Matching Brickline & Enova) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {(['All', 'Active', 'Pending', 'Coming Soon'] as const).map((tab) => {
            const count = tab === 'All' ? 34 : tab === 'Active' ? 26 : tab === 'Pending' ? 6 : 2;
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#141413] text-white shadow-xs'
                    : 'bg-white border border-[#E5E3DC] text-[#57554F] hover:bg-[#FAF9F5]'
                }`}
              >
                {tab} {count}
              </button>
            );
          })}

          <div className="hidden sm:flex items-center gap-2 pl-2">
            <button
              type="button"
              className="px-3.5 py-2 rounded-full bg-white border border-[#E5E3DC] text-xs font-medium text-[#57554F] flex items-center gap-1.5 hover:bg-[#FAF9F5] cursor-pointer"
            >
              <span>Price</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              className="px-3.5 py-2 rounded-full bg-white border border-[#E5E3DC] text-xs font-medium text-[#57554F] flex items-center gap-1.5 hover:bg-[#FAF9F5] cursor-pointer"
            >
              <span>Property type</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              className="px-3.5 py-2 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-medium text-[#059669] flex items-center gap-1.5 cursor-pointer"
            >
              <span>Area: Westside / Central London</span>
              <span className="text-[10px]">✕</span>
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#8C887F] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search address or borough..."
            className="pl-9 pr-4 py-2 rounded-full border border-[#E5E3DC] bg-white text-xs text-[#141413] focus:outline-none focus:border-[#1E3832] w-64"
          />
        </div>
      </div>

      {/* Bento Spotlight: Listing of the Week, Avg DOM Chart, Needs Attention */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Listing of the Week (6 cols) */}
        <div className="lg:col-span-6 bg-white p-6 rounded-3xl border border-[#E5E3DC] shadow-sm flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-full bg-[#1E3832] text-white text-[11px] font-mono uppercase tracking-wider font-bold">
              ★ Listing of the week
            </span>
            <div className="flex items-center gap-1 text-xs text-[#57554F]">
              <Heart className="w-4 h-4 fill-red-500 text-red-500" />
              <span>21</span>
            </div>
          </div>

          <div className="aspect-[16/9] rounded-2xl overflow-hidden relative bg-black/5">
            <Image
              src="/images/home/portfolio/home-portfolio-project-01.jpg"
              alt="Listing of the week"
              fill
              className="object-cover"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div>
              <h2 className="font-sans text-2xl font-bold text-[#141413]">
                7 Marina Gate #1204
              </h2>
              <p className="text-xs text-[#57554F] pt-0.5">
                Waterfront condo · 2 bd · 2 ba · 1,140 sf · £604/sf · 4 DOM
              </p>
              <div className="flex items-center gap-3 pt-2 text-[11px] text-[#57554F] font-mono">
                <span className="flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" /> 1.1k views
                </span>
                <span>·</span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> 3 tour requests
                </span>
                <span>·</span>
                <span className="font-bold text-[#059669]">7 matched buyers</span>
              </div>
            </div>

            <div className="text-right space-y-2">
              <span className="font-sans text-3xl font-black text-[#1E3832]">
                £689k
              </span>
              <div>
                <button
                  type="button"
                  className="px-4 py-2 rounded-full bg-[#141413] text-white text-xs font-bold hover:bg-[#1E3832] transition-colors cursor-pointer"
                >
                  Send to buyers
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Avg DOM Bar Chart (3 cols) */}
        <div className="lg:col-span-3 bg-[#1E3832] text-white p-6 rounded-3xl flex flex-col justify-between space-y-4 shadow-md">
          <div className="space-y-1">
            <p className="text-[10px] font-mono uppercase tracking-wider text-[#E2A03F]">
              Avg Days On Market
            </p>
            <h2 className="font-sans text-5xl font-black text-white">23</h2>
            <p className="text-xs text-white/70">
              4 days faster than London metro · 98.7% list-to-sale
            </p>
          </div>

          {/* Bar Chart Visualization */}
          <div className="h-32 flex items-end gap-2.5 pt-4">
            {[45, 65, 80, 55, 95, 30, 23].map((val, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                <div
                  className={`w-full rounded-t-md transition-all ${
                    idx === 6 ? 'bg-[#10B981]' : 'bg-white/20'
                  }`}
                  style={{ height: `${val}%` }}
                />
                <span className="text-[9px] font-mono text-white/50">W{idx + 1}</span>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-white/10 text-[11px] text-white/80 flex items-center justify-between">
            <span>Absorption Rate:</span>
            <span className="font-bold text-[#E2A03F]">3.2 Months</span>
          </div>
        </div>

        {/* Needs Attention Widget (3 cols) */}
        <div className="lg:col-span-3 bg-[#181B1A] text-white p-6 rounded-3xl flex flex-col justify-between space-y-4 shadow-md">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h2 className="text-xs font-mono uppercase tracking-wider font-bold text-[#E2A03F] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400" />
              Needs Attention
            </h2>
            <span className="w-5 h-5 rounded-full bg-red-500/20 text-red-400 text-[10px] font-bold flex items-center justify-center">
              3
            </span>
          </div>

          <div className="space-y-3">
            {[
              {
                title: '17 Bellamy Rd',
                detail: 'Listing expires in 3 days · 61 DOM',
                action: 'Renew / reprice',
              },
              {
                title: '4128 Alder Ct',
                detail: 'Appraisal £28k under offer',
                action: 'Review appraisal',
              },
              {
                title: '52 Quarry Lane',
                detail: 'Listing photos 90+ days old',
                action: 'Schedule reshoot',
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1 hover:bg-white/10 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-white">{item.title}</p>
                  <span className="w-2 h-2 rounded-full bg-red-400" />
                </div>
                <p className="text-[11px] text-white/60">{item.detail}</p>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="w-full py-2.5 rounded-full border border-white/20 hover:bg-white/10 text-xs font-bold text-white transition-colors cursor-pointer"
          >
            Review All Actions
          </button>
        </div>
      </div>

      {/* View Mode Switching: Grid or Map */}
      {viewMode === 'map' ? (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] space-y-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-mono uppercase tracking-wider font-bold text-[#141413]">
              Map • Central &amp; West London Listings (34)
            </h2>
            <button
              type="button"
              className="px-4 py-2 rounded-full bg-[#141413] text-white text-xs font-bold"
            >
              Send to buyers
            </button>
          </div>

          {/* London Map Canvas Simulation with Price Badges */}
          <div className="relative aspect-[21/9] rounded-2xl bg-[#F0EDE6] overflow-hidden border border-[#E5E3DC] flex items-center justify-center">
            {/* SVG River Thames curve */}
            <svg
              className="absolute inset-0 w-full h-full opacity-40 pointer-events-none"
              viewBox="0 0 1000 400"
              preserveAspectRatio="none"
            >
              <path
                d="M 0,220 C 200,200 350,300 500,220 C 650,140 800,240 1000,180"
                fill="none"
                stroke="#60A5FA"
                strokeWidth="24"
              />
            </svg>

            {/* Price Map Pins */}
            <div className="absolute top-[30%] left-[18%] bg-[#1E3832] text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-lg hover:scale-110 transition-transform cursor-pointer">
              £4.2M
            </div>
            <div className="absolute top-[45%] left-[32%] bg-[#1E3832] text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-lg hover:scale-110 transition-transform cursor-pointer">
              £2.4M
            </div>
            <div className="absolute top-[28%] left-[46%] bg-[#1E3832] text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-lg hover:scale-110 transition-transform cursor-pointer">
              £4M
            </div>
            <div className="absolute bottom-[35%] left-[28%] bg-[#1E3832] text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-lg hover:scale-110 transition-transform cursor-pointer">
              £2.3M
            </div>
            <div className="absolute bottom-[28%] left-[54%] bg-[#1E3832] text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-lg hover:scale-110 transition-transform cursor-pointer">
              £2.5M
            </div>
            <div className="absolute top-[38%] right-[22%] bg-[#1E3832] text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-lg hover:scale-110 transition-transform cursor-pointer">
              £3.6M
            </div>
            <div className="absolute bottom-[40%] right-[35%] bg-[#059669] ring-4 ring-[#059669]/20 text-white px-3.5 py-1.5 rounded-full text-xs font-extrabold shadow-xl hover:scale-110 transition-transform cursor-pointer">
              £975k · 212 Fern
            </div>
          </div>
        </div>
      ) : (
        /* 9 Listings Cards Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredListings.map((listing) => (
            <article
              key={listing.id}
              className="bg-white rounded-3xl p-5 border border-[#E5E3DC] hover:shadow-xl transition-all duration-300 flex flex-col justify-between space-y-4 group"
            >
              {/* Photo & Status Badge */}
              <div className="space-y-3">
                <div className="aspect-[16/10] rounded-2xl overflow-hidden relative bg-black/5">
                  <Image
                    src={listing.image}
                    alt={listing.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border shadow-xs ${getStatusBadge(
                        listing.status
                      )}`}
                    >
                      {listing.status}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleFavorite(listing.id)}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center text-[#57554F] hover:text-red-500 transition-colors shadow-xs cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        favoritesMap[listing.id]
                          ? 'fill-red-500 text-red-500'
                          : ''
                      }`}
                    />
                  </button>
                </div>

                {/* Details */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <h2 className="font-sans text-xl font-bold text-[#141413] group-hover:text-[#1E3832] transition-colors">
                      {listing.title}
                    </h2>
                    <span className="font-sans text-xl font-extrabold text-[#1E3832]">
                      {listing.price}
                    </span>
                  </div>
                  <p className="text-xs text-[#57554F]">{listing.specs}</p>
                </div>
              </div>

              {/* Bottom Footer Details */}
              <div className="pt-3 border-t border-[#E5E3DC] flex items-center justify-between text-xs">
                <span className="text-[#8C887F] font-mono">
                  ● {listing.dom} DOM
                </span>
                <span className="text-[#059669] font-bold group-hover:translate-x-1 transition-transform inline-flex items-center gap-1 cursor-pointer">
                  <span>{listing.matchedBuyers} matched buyers</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
