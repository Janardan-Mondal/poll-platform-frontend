import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { pollAPI } from '../services/api';

export const Dashboard = () => {
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPolls();
  }, []);

  const fetchPolls = async () => {
    try {
      setLoading(true);
      const response = await pollAPI.getMyPolls();
      setPolls(response.data.polls);
    } catch (err) {
      setError('Failed to load polls');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (pollId) => {
    if (!confirm('Are you sure you want to delete this poll?')) return;

    try {
      await pollAPI.deletePoll(pollId);
      setPolls(polls.filter((p) => p._id !== pollId));
    } catch (err) {
      setError('Failed to delete poll');
    }
  };

  return (
    <div className="container py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-800">My Polls</h1>
        <Link to="/create" className="btn btn-primary">
          Create New Poll
        </Link>
      </div>

      {error && <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-lg">{error}</div>}

      {loading ? (
        <div className="text-center py-8">
          <p className="text-gray-600">Loading polls...</p>
        </div>
      ) : polls.length === 0 ? (
        <div className="card text-center">
          <p className="text-gray-600 mb-4">You haven't created any polls yet.</p>
          <Link to="/create" className="btn btn-primary">
            Create Your First Poll
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {polls.map((poll) => (
            <div key={poll._id} className="card">
              <h3 className="text-xl font-bold mb-2 text-gray-800">{poll.title}</h3>
              <p className="text-gray-600 mb-4 text-sm">
                {poll.description || 'No description'}
              </p>

              <div className="text-sm text-gray-600 mb-4 space-y-1">
                <p>
                  <strong>Responses:</strong> {poll.totalResponses}
                </p>
                <p>
                  <strong>Status:</strong>{' '}
                  <span className={poll.isExpired ? 'text-red-600' : 'text-green-600'}>
                    {poll.isExpired ? 'Expired' : 'Active'}
                  </span>
                </p>
                <p>
                  <strong>Published:</strong> {poll.isPublished ? 'Yes' : 'No'}
                </p>
              </div>

              <div className="space-y-2">
                <Link
                  to={`/poll/${poll._id}`}
                  className="btn btn-primary w-full text-center"
                >
                  View & Edit
                </Link>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      const url = `${window.location.origin}/respond/${poll.shareToken}`;
                      navigator.clipboard.writeText(url);
                      alert('Poll link copied to clipboard!');
                    }}
                    className="btn btn-secondary flex-1"
                  >
                    Copy Link
                  </button>
                  <button
                    onClick={() => handleDelete(poll._id)}
                    className="btn btn-danger flex-1"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
