import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container py-20">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-5xl font-bold text-gray-800 mb-4">
            Create & Share Polls Effortlessly
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Build interactive polls, collect feedback, and share results with your audience. Perfect for surveys, feedback forms, and quick decisions.
          </p>

          <div className="flex gap-4 justify-center flex-wrap">
            {isAuthenticated ? (
              <>
                <Link to="/create" className="btn btn-primary px-8 py-3 text-lg">
                  Create a Poll
                </Link>
                <Link to="/dashboard" className="btn btn-secondary px-8 py-3 text-lg">
                  View My Polls
                </Link>
              </>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary px-8 py-3 text-lg">
                  Get Started
                </Link>
                <Link to="/login" className="btn btn-secondary px-8 py-3 text-lg">
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Features */}
        <div className="mt-20 grid gap-8 md:grid-cols-3">
          <div className="card text-center">
            <div className="text-4xl mb-4">📊</div>
            <h3 className="text-xl font-bold mb-2">Easy to Create</h3>
            <p className="text-gray-600">
              Build polls with multiple questions and options in minutes
            </p>
          </div>

          <div className="card text-center">
            <div className="text-4xl mb-4">🔗</div>
            <h3 className="text-xl font-bold mb-2">Share & Collect</h3>
            <p className="text-gray-600">
              Get a shareable link and collect anonymous or authenticated responses
            </p>
          </div>

          <div className="card text-center">
            <div className="text-4xl mb-4">📈</div>
            <h3 className="text-xl font-bold mb-2">Analyze Results</h3>
            <p className="text-gray-600">
              View detailed analytics and publish results for everyone to see
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
