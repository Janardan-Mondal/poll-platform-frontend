import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { pollAPI } from '../services/api';

export const RespondToPoll = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [poll, setPoll] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [answers, setAnswers] = useState({});
  const [liveStats, setLiveStats] = useState(null);

  useEffect(() => {
    fetchPoll();

    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000');
    socket.emit('join-poll', { token });

    socket.on('poll-state', (data) => {
      setLiveStats(data);
    });

    socket.on('response-update', (data) => {
      setLiveStats((prev) => ({
        ...prev,
        totalResponses: data.totalResponses,
        questions: data.questions,
      }));
    });

    return () => {
      socket.emit('leave-poll', { token });
      socket.disconnect();
    };
  }, [token]);

  const fetchPoll = async () => {
    try {
      setLoading(true);
      const response = await pollAPI.getPollByToken(token);
      const pollData = response.data.poll;

      if (pollData.isExpired) {
        setError('This poll has expired and is no longer accepting responses.');
        setLoading(false);
        return;
      }

      if (pollData.hasResponded) {
        setError('You have already responded to this poll.');
        setLoading(false);
        return;
      }

      setPoll(pollData);

      // Initialize answers object
      const initialAnswers = {};
      pollData.questions.forEach((q) => {
        initialAnswers[q.id] = '';
      });
      setAnswers(initialAnswers);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load poll');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionId, optionId) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionId,
    }));
  };

  const validateAnswers = () => {
    for (const question of poll.questions) {
      if (question.mandatory && !answers[question.id]) {
        setError(`Please answer: ${question.text}`);
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateAnswers()) return;

    setSubmitting(true);

    try {
      const responseData = {
        answers: poll.questions.map((q) => ({
          questionId: q.id,
          selectedOptionId: answers[q.id] || null,
        })),
      };

      await pollAPI.submitResponse(token, responseData);
      setSuccess(true);

      setTimeout(() => {
        if (poll.isPublished) {
          navigate(`/results/${token}`);
        } else {
          navigate('/');
        }
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit response');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading poll...</p>
      </div>
    );
  }

  if (error && !poll) {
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

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="card text-center max-w-md">
          <div className="text-4xl text-green-600 mb-4">✓</div>
          <p className="text-lg font-bold text-gray-800 mb-2">Thank you!</p>
          <p className="text-gray-600">Your response has been recorded.</p>
          {poll?.isPublished && (
            <p className="text-gray-600 mt-2">Redirecting to results...</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container py-8">
        <div className="max-w-2xl mx-auto">
          {/* Poll Header */}
          <div className="card mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">{poll?.title}</h1>
            {poll?.description && (
              <p className="text-gray-600">{poll.description}</p>
            )}

            {/* Live Stats */}
            {liveStats && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-600">
                  Live: <strong>{liveStats.totalResponses}</strong> responses so far
                </p>
              </div>
            )}
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-100 text-red-700 rounded-lg">{error}</div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {poll?.questions.map((question, index) => (
              <div key={question.id} className="card">
                <h3 className="text-lg font-bold text-gray-800 mb-4">
                  {index + 1}. {question.text}
                  {question.mandatory && <span className="text-red-600 ml-1">*</span>}
                </h3>

                <div className="space-y-3">
                  {question.options.map((option) => (
                    <label
                      key={option.id}
                      className="flex items-center p-3 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-blue-400 transition"
                    >
                      <input
                        type="radio"
                        name={`question-${question.id}`}
                        value={option.id}
                        checked={answers[question.id] === option.id}
                        onChange={() => handleAnswerChange(question.id, option.id)}
                        className="w-4 h-4 mr-3"
                      />
                      <span className="text-gray-700">{option.text}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary w-full py-3 disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Response'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
