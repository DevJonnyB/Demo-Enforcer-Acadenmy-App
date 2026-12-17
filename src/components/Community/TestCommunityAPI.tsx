// src/components/Community/TestCommunityAPI.tsx
import React, { useState } from 'react';

export const TestCommunityAPI: React.FC = () => {
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const API_URL = 'http://localhost:4000/api';

  const testEndpoint = async (endpoint: string) => {
    setLoading(true);
    setError(null);
    try {
      const url = `${API_URL}${endpoint}`;
      console.log('🔍 Testing URL:', url);
      
      const response = await fetch(url, {
        credentials: 'include',
      });
      
      console.log('📊 Response status:', response.status);
      const data = await response.json();
      console.log('📦 Response data:', data);
      
      setResults({ endpoint, status: response.status, data });
    } catch (err: any) {
      console.error('❌ Error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-4 dark:text-white">Test Community API</h2>
      
      <div className="space-y-2 mb-4">
        <button
          onClick={() => testEndpoint('/community/stats')}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          disabled={loading}
        >
          Test /community/stats
        </button>
        
        <button
          onClick={() => testEndpoint('/community/posts')}
          className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          disabled={loading}
        >
          Test /community/posts
        </button>
        
        <button
          onClick={() => testEndpoint('/community/posts?filter=hot&limit=20')}
          className="w-full px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700"
          disabled={loading}
        >
          Test /community/posts?filter=hot&limit=20
        </button>
        
        <button
          onClick={() => testEndpoint('/community/messages?limit=50')}
          className="w-full px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
          disabled={loading}
        >
          Test /community/messages?limit=50
        </button>
      </div>

      {loading && (
        <div className="p-4 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded">
          Loading...
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 rounded">
          Error: {error}
        </div>
      )}

      {results && !loading && (
        <div className="p-4 bg-gray-100 dark:bg-gray-700 rounded">
          <h3 className="font-bold dark:text-white mb-2">Results:</h3>
          <div className="text-sm dark:text-gray-300">
            <p><strong>Endpoint:</strong> {results.endpoint}</p>
            <p><strong>Status:</strong> {results.status}</p>
            <pre className="mt-2 p-2 bg-white dark:bg-gray-900 rounded overflow-auto max-h-96">
              {JSON.stringify(results.data, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
