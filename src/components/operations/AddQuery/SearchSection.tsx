'use client';

import React from 'react';
import { FaSearch, FaSpinner, FaExclamationCircle } from 'react-icons/fa';

interface SearchSectionProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  onSearch: (e: React.FormEvent) => void;
  isSearching: boolean;
  searchError: string | null;
  appNo?: string;
}

export default function SearchSection({
  searchTerm,
  setSearchTerm,
  onSearch,
  isSearching,
  searchError,
  appNo
}: SearchSectionProps) {
  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4 lg:p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
          <FaSearch className="text-blue-600 text-sm" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-black">Search Application</h2>
          <p className="text-gray-700 text-sm font-medium">Enter application number to find sanctioned cases</p>
        </div>
        {appNo && (
          <span className="ml-auto bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
            Auto-loaded: {appNo}
          </span>
        )}
      </div>

      <form onSubmit={onSearch} className="space-y-4">
        <div className="relative">
          <input
            type="text"
            placeholder="Enter App.No (e.g., GGNP001, APP123)"
            className="w-full h-12 pl-10 pr-4 text-base font-bold text-black bg-white border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none transition-all duration-200"
            style={{ color: '#000000', backgroundColor: '#ffffff', fontWeight: '700' }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
        </div>
        
        <button
          type="submit"
          disabled={isSearching || !searchTerm.trim()}
          className="w-full h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg font-semibold text-base transition-all duration-200 flex items-center justify-center gap-2 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
        >
          {isSearching ? (
            <>
              <FaSpinner className="animate-spin" />
              Searching...
            </>
          ) : (
            <>
              <FaSearch />
              Search Application
            </>
          )}
        </button>
      </form>
      
      {searchError && (
        <div className="mt-6 bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <FaExclamationCircle className="text-red-500 mt-1 flex-shrink-0" />
            <div>
              <h4 className="font-semibold text-red-800 mb-1">Search Failed</h4>
              <p className="text-red-700 text-sm whitespace-pre-wrap">{searchError}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
