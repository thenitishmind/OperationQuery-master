'use client';

import React, { useState } from 'react';
import { FaPlus, FaTimes, FaChevronDown, FaPaperPlane, FaSpinner } from 'react-icons/fa';

interface QueryItem {
  id: number;
  text: string;
  isCustom?: boolean;
  team?: 'Sales' | 'Credit' | 'Custom';
}

interface QueryFormProps {
  queries: QueryItem[];
  setQueries: React.Dispatch<React.SetStateAction<QueryItem[]>>;
  sendTo: string[];
  setSendTo: React.Dispatch<React.SetStateAction<string[]>>;
  onSubmit: (e: React.FormEvent) => void;
  isSubmitting: boolean;
  onCustomQuery: (queryId: number) => void;
}

// Available teams
const availableTeams = [
  { id: 'Sales', label: '🏢 Sales Team', color: 'bg-blue-50 hover:bg-blue-100' },
  { id: 'Credit', label: '💳 Credit Team', color: 'bg-green-50 hover:bg-green-100' },
];

// Predefined query options
const salesQueries = [
  "Application form missing / Incomplete filled / Photo missing / Sign missing / Cross sign missing in photo",
  "KYC missing / Self-attested missing / OSV missing / Clear image missing",
  "Signature / Any change related to rate, tenure, ROI, insurance, sanction condition, Applicant & Co-applicant details mismatch",
  "Borrower & Co-Borrower details missing / Borrower declaration form missing / RM details & sign missing",
  "Property owner details missing / Sign missing / Description of property missing",
  "Declarant details wrongly mentioned / Declarant sign in wrong place",
  "Details wrongly mentioned / Signing issue",
  "Complete login details required / Login fee missing / Cheque & online payment image missing",
  "As per sanction another person cheque / Signing issues / Favour wrong or missing / SDPC missing / If mandate done – 5 SPDC required",
  "As per sanction another person cheque / Signing issues / Favour wrong or missing / SDPC missing / As per policy all Co-Applicants 3 PDC required",
  "NACH form wrong place / Wrong details mentioned / As per sanction another person cheque",
  "Insured person sign missing, wrong place sign / Declarant sign missing / Declarant KYC missing",
  "Insured person sign missing, wrong place sign / Insurance form missing",
  "Property owner details mismatch / Date issue / Product name mismatch",
  "Signature missing / Bank account missing / Repayment change",
  "Guarantor details missing / Sign missing / Photo missing",
  "A/C details wrong / Sign missing / Bank stamp missing",
  "Repayment A/c Banking"
];

const creditQueries = [
  "Applicant & Co-Applicant details missing or wrong / Condition mismatch (ROI, tenure, processing fee, insurance etc.)",
  "Resi & office FI missing / Negative & refer cases",
  "A/C details wrong / Refer & fake cases",
  "Sign missing / Property details wrong / Product mismatch / Property value issue",
  "CIBIL & crime report missing",
  "Property owner details mismatch / Date issue / Product name mismatch & Search report issue / Document missing as per Legal (Credit/Sales overlap)",
  "Credit condition vetting issue / Condition mismatch between CAM & sanction"
];

export default function QueryForm({
  queries,
  setQueries,
  sendTo,
  setSendTo,
  onSubmit,
  isSubmitting,
  onCustomQuery
}: QueryFormProps) {
  const [isQueryDropdownOpen, setIsQueryDropdownOpen] = useState<{[key: number]: boolean}>({});

  const handleQueryChange = (id: number, text: string, isCustom = false, team?: 'Sales' | 'Credit' | 'Custom') => {
    setQueries(prev => prev.map(q => 
      q.id === id 
        ? { ...q, text, isCustom, team: team || q.team }
        : q
    ));
  };

  const addQuery = () => {
    const newId = Math.max(0, ...queries.map(q => q.id)) + 1;
    setQueries([...queries, { id: newId, text: '' }]);
  };

  const removeQuery = (id: number) => {
    if (queries.length > 1) {
      setQueries(queries.filter(q => q.id !== id));
    }
  };

  const handleTeamSelection = (teamId: string) => {
    setSendTo([teamId]);
  };

  const toggleQueryDropdown = (queryId: number) => {
    setIsQueryDropdownOpen(prev => ({
      ...prev,
      [queryId]: !prev[queryId]
    }));
  };

  const handleDropdownSelect = (queryId: number, selectedQuery: string) => {
    handleQueryChange(queryId, selectedQuery);
    setIsQueryDropdownOpen(prev => ({ ...prev, [queryId]: false }));
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
            <FaPlus className="text-white text-xl" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white">Add New Query</h3>
            <p className="text-emerald-100">Real-time submission to selected teams</p>
          </div>
        </div>
      </div>
      
      <div className="p-6 lg:p-8">
        <form onSubmit={onSubmit} className="space-y-6">
          {/* Team Selection */}
          <div className="space-y-3">
            <label className="text-base font-bold text-black">Select Team</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {availableTeams.map((team) => (
                <button
                  key={team.id}
                  type="button"
                  onClick={() => handleTeamSelection(team.id)}
                  className={`p-3 rounded-lg border-2 transition-all duration-200 text-left ${
                    sendTo.includes(team.id)
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-300 hover:border-gray-400 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-base ${
                      team.id === 'Sales' ? 'bg-blue-100 text-blue-600' :
                      'bg-green-100 text-green-600'
                    }`}>
                      {team.label.split(' ')[0]}
                    </div>
                    <div>
                      <p className="font-bold text-black">{team.label.split(' ').slice(1).join(' ')}</p>
                      <p className="text-sm text-gray-700 font-medium">
                        {team.id === 'Sales' ? 'Documentation & Process' :
                         'Financial & Approval'}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
          
          {/* Query Input */}
          <div className="space-y-4">
            <label className="text-base font-bold text-black">Query Details</label>
            
            {queries.map((query, index) => (
              <div key={query.id} className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center text-xs font-bold text-black">
                    {index + 1}
                  </span>
                  <h4 className="font-bold text-black text-sm">Query {index + 1}</h4>
                  {queries.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeQuery(query.id)}
                      className="ml-auto w-6 h-6 text-red-500 hover:bg-red-50 rounded-lg flex items-center justify-center transition-colors"
                    >
                      <FaTimes />
                    </button>
                  )}
                </div>
                
                {/* Predefined Query Selection */}
                <div className="relative">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => toggleQueryDropdown(query.id)}
                      className={`flex-1 p-3 bg-white border-2 rounded-lg text-left transition-all duration-200 ${
                        query.text && !query.isCustom 
                          ? 'border-green-500 bg-green-50 cursor-default' 
                          : 'border-gray-300 hover:border-gray-400 focus:border-blue-500 focus:outline-none'
                      }`}
                      disabled={Boolean(query.text && !query.isCustom)}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`font-medium ${
                          query.text && !query.isCustom 
                            ? 'text-green-700' 
                            : 'text-black'
                        }`}>
                          {query.text && !query.isCustom 
                            ? `✅ ${query.text.substring(0, 50)}${query.text.length > 50 ? '...' : ''}`
                            : `📋 Select from ${sendTo[0]} team queries...`
                          }
                        </span>
                        <FaChevronDown className={`transition-transform ${
                          query.text && !query.isCustom 
                            ? 'text-green-500' 
                            : 'text-gray-400'
                        } ${isQueryDropdownOpen[query.id] ? 'rotate-180' : ''}`} />
                      </div>
                    </button>
                    
                    {/* Clear button - only show when a query is selected from dropdown */}
                    {query.text && !query.isCustom && (
                      <button
                        type="button"
                        onClick={() => handleQueryChange(query.id, '', false)}
                        className="px-3 py-3 bg-red-100 hover:bg-red-200 border-2 border-red-300 rounded-lg text-red-600 transition-all duration-200 flex items-center justify-center"
                        title="Clear selected query"
                      >
                        <FaTimes />
                      </button>
                    )}
                  </div>
                  
                  {isQueryDropdownOpen[query.id] && (
                    <div className="absolute z-20 top-full mt-1 w-full bg-white rounded-lg shadow-xl border border-gray-300 max-h-72 overflow-y-auto">
                      {/* Single Team Layout */}
                        <div>
                          <div className={`${sendTo[0] === 'Sales' ? 'bg-blue-600' : 'bg-green-600'} text-white p-2 font-bold text-center text-sm`}>
                            {sendTo[0] === 'Sales' ? '🏢 Sales Queries' : '💳 Credit Queries'}
                          </div>
                          <div className="max-h-60 overflow-y-auto">
                            {(sendTo[0] === 'Sales' ? salesQueries : creditQueries).map((teamQuery, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => handleDropdownSelect(query.id, teamQuery)}
                                className={`w-full p-2 text-left hover:${sendTo[0] === 'Sales' ? 'bg-blue-50' : 'bg-green-50'} border-b border-gray-100 text-xs font-medium text-black transition-colors`}
                              >
                                {teamQuery}
                              </button>
                            ))}
                          </div>
                        </div>
                      
                      {/* Custom Option */}
                      <button
                        type="button"
                        onClick={() => {
                          onCustomQuery(query.id);
                          setIsQueryDropdownOpen(prev => ({ ...prev, [query.id]: false }));
                        }}
                        className="w-full p-2 text-left hover:bg-yellow-50 border-t-2 border-yellow-200 text-xs font-bold text-yellow-900 transition-colors"
                      >
                        ✏️ Write Custom Query
                      </button>
                    </div>
                  )}
                </div>
                
                {/* Custom Text Input */}
                <textarea
                  value={query.text}
                  onChange={(e) => handleQueryChange(query.id, e.target.value)}
                  placeholder={query.text && !query.isCustom ? "Query selected from dropdown" : "Or write your custom query here..."}
                  disabled={Boolean(query.text && !query.isCustom)}
                  className={`w-full h-24 p-3 border-2 rounded-lg resize-none transition-all duration-200 font-medium ${
                    query.text && !query.isCustom 
                      ? 'border-gray-200 bg-gray-100 text-gray-500 cursor-not-allowed' 
                      : 'border-gray-300 focus:border-blue-500 focus:outline-none text-black bg-white'
                  }`}
                  style={{ 
                    color: query.text && !query.isCustom ? '#6B7280' : '#000000', 
                    backgroundColor: query.text && !query.isCustom ? '#F3F4F6' : '#ffffff', 
                    fontWeight: '600' 
                  }}
                />
              </div>
            ))}
            
            {/* Add Another Query Button */}
            <button
              type="button"
              onClick={addQuery}
              className="w-full h-12 border-2 border-dashed border-gray-400 rounded-lg text-black hover:border-blue-500 hover:text-blue-600 transition-all duration-200 flex items-center justify-center gap-2 font-bold bg-gray-50"
            >
              <FaPlus />
              Add Another Query
            </button>
          </div>
          
          {/* Submit Button */}
          <div className="pt-6 border-t border-gray-200">
            <button
              type="submit"
              disabled={isSubmitting || queries.some(q => !q.text.trim())}
              className="w-full h-12 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-lg font-bold text-base transition-all duration-200 flex items-center justify-center gap-2 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
            >
              {isSubmitting ? (
                <>
                  <FaSpinner className="animate-spin" />
                  Submitting Query...
                </>
              ) : (
                <>
                  <FaPaperPlane />
                  Submit Query to {sendTo[0]} Team
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
