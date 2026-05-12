import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { pollAPI } from '../services/api';

export const PollResults = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchResults();

    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000');
    socket.emit('join-poll', { token });

    socket.on('response-update', (data) => {
      // Refresh results when new responses come in
      fetchResults();
    });

    return () => {
      socket.emit('leave-poll', { token });
      socket.disconnect();
    };
  }, [token]);

  const fetchResults = async () => {
    try {
      setLoading(true);
      const response = await pollAPI.getResults(token);
      setResults(response.data.results);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load results');
      if (err.response?.status === 403) {
        setError('Results for this poll have not been published yet.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading results...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="card text-center max-w-md">
          <p className="text-red-600 mb-4">{error}</p>
          <button onClick={() => navigate('/')} className="btn btn-primary">
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container py-8">
        <div className="max-w-2xl mx-auto">
          {/* Results Header */}
          <div className="card mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-4">{results?.title}</h1>
            {results?.description && (
              <p className="text-gray-600 mb-4">{results.description}</p>
            )}

            <div className="pt-4 border-t border-gray-200">
              <p className="text-lg font-bold text-blue-600">
                Total Responses: {results?.totalResponses}
              </p>
            </div>
          </div>

          {/* Results */}
          <div className="space-y-6">
            {results?.questions.map((question, index) => (
              <div key={index} className="card">
                <h3 className="text-lg font-bold text-gray-800 mb-6">{index + 1}. {question.text}</h3>

                <div className="space-y-4">
                  {question.options.map((option, oIndex) => (
                    <div key={oIndex}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-700 font-medium">{option.text}</span>
                        <span className="text-gray-600 font-bold">
                          {option.responseCount} ({option.percentage}%)
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-500"
                          style={{ width: `${option.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="mt-8 text-center">
            <button
              onClick={() => navigate('/')}
              className="btn btn-primary"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
