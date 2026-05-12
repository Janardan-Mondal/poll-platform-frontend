import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import { pollAPI } from "../services/api";

export const PollDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [publishLoading, setPublishLoading] = useState(false);

  useEffect(() => {
    fetchAnalytics();

    // Setup Socket.io connection
    const socket = io(
      import.meta.env.VITE_SOCKET_URL || "http://localhost:5000",
    );
    socket.emit("join-poll", {
      pollId: id,
      token: localStorage.getItem("token"),
    });

    socket.on("response-update", (data) => {
      if (data.pollId === id) {
        setAnalytics((prev) => ({
          ...prev,
          totalResponses: data.totalResponses,
          questions: data.questions,
        }));
      }
    });

    return () => {
      socket.emit("leave-poll", { pollId: id });
      socket.disconnect();
    };
  }, [id]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await pollAPI.getAnalytics(id);
      setAnalytics(response.data.analytics);
    } catch (err) {
      setError("Failed to load analytics");
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async () => {
    setPublishLoading(true);
    try {
      await pollAPI.publishPoll(id);
      setAnalytics((prev) => ({ ...prev, isPublished: true }));
    } catch (err) {
      setError("Failed to publish poll");
    } finally {
      setPublishLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-8">
        <p className="text-center text-gray-600">Loading poll details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-8">
        <div className="card text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => navigate("/dashboard")}
            className="btn btn-primary"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="container py-8">
        <p className="text-center text-gray-600">No analytics data available</p>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            {analytics.title}
          </h1>
          <p className="text-gray-600 mt-2">
            Created on {new Date(analytics.createdAt).toLocaleDateString()}
          </p>
        </div>
        <button
          onClick={() => navigate("/dashboard")}
          className="btn btn-secondary"
        >
          Back
        </button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4 mb-8">
        <div className="card text-center">
          <p className="text-gray-600 text-sm">Total Responses</p>
          <p className="text-3xl font-bold text-blue-600">
            {analytics.totalResponses}
          </p>
        </div>
        <div className="card text-center">
          <p className="text-gray-600 text-sm">Status</p>
          <p
            className={`text-lg font-bold ${analytics.isExpired ? "text-red-600" : "text-green-600"}`}
          >
            {analytics.isExpired ? "Expired" : "Active"}
          </p>
        </div>
        <div className="card text-center">
          <p className="text-gray-600 text-sm">Published</p>
          <p
            className={`text-lg font-bold ${analytics.isPublished ? "text-green-600" : "text-gray-600"}`}
          >
            {analytics.isPublished ? "Yes" : "No"}
          </p>
        </div>
        <div className="card text-center">
          <p className="text-gray-600 text-sm">Expiry Date</p>
          <p className="text-lg font-bold text-gray-800">
            {analytics.expiryDate
              ? new Date(analytics.expiryDate).toLocaleDateString()
              : "Never"}
          </p>
        </div>
      </div>

      {/* Questions and Responses */}
      <div className="space-y-6 mb-8">
        {analytics.questions.map((question, index) => (
          <div key={question.id} className="card">
            <h3 className="text-lg font-bold mb-4 text-gray-800">
              {index + 1}. {question.text}
            </h3>

            {question.options.length === 0 ? (
              <p className="text-gray-600">No responses yet</p>
            ) : (
              <div className="space-y-3">
                {question.options.map((option) => (
                  <div key={option.id}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-gray-700">{option.text}</span>
                      <span className="text-gray-600 text-sm">
                        {option.responseCount} ({option.percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all"
                        style={{ width: `${option.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Publish Button */}
      {!analytics.isPublished && (
        <div className="card bg-blue-50 border-2 border-blue-200">
          <p className="text-gray-700 mb-4">
            Ready to share your results? Publish this poll to allow respondents
            to see the final outcomes.
          </p>
          <button
            onClick={handlePublish}
            disabled={publishLoading}
            className="btn btn-primary disabled:opacity-50"
          >
            {publishLoading ? "Publishing..." : "Publish Results"}
          </button>
        </div>
      )}

      {analytics.isPublished && (
        <div className="card bg-green-50 border-2 border-green-200">
          <p className="text-green-700">
            ✓ This poll's results are now visible to all respondents!
          </p>
        </div>
      )}
    </div>
  );
};
