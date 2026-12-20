import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { fetchPublicComplaints, toggleComplaintUpvote } from '../api/complaints.js';
import { getErrorMessage } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import ComplaintCard from '../components/ComplaintCard.jsx';
import Loader from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { PUBLIC_CATEGORIES, STATUSES } from '../utils/constants.js';

export default function PublicBoardPage() {
  const [complaints, setComplaints] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('recent');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [upvotingId, setUpvotingId] = useState(null);
  const [upvotedMap, setUpvotedMap] = useState({});

  const { isStudentVerified, studentToken } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchPublicComplaints({
        category,
        status,
        sort,
        search,
        page,
        limit: 9,
      });
      setComplaints(data.complaints);
      setPagination(data.pagination);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load public complaints.'));
    } finally {
      setLoading(false);
    }
  }, [category, status, sort, search, page]);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  function handleResetFilters() {
    setCategory('all');
    setStatus('all');
    setSort('recent');
    setSearchInput('');
    setSearch('');
    setPage(1);
  }

  async function handleUpvote(complaintId) {
    if (!isStudentVerified) {
      toast.info('Please verify your enrollment number to upvote.');
      navigate('/verify', { state: { from: '/board' } });
      return;
    }

    setUpvotingId(complaintId);
    try {
      const data = await toggleComplaintUpvote(complaintId, studentToken);
      setComplaints((prev) =>
        prev.map((item) =>
          item._id === complaintId ? { ...item, upvoteCount: data.upvoteCount } : item
        )
      );
      setUpvotedMap((prev) => ({ ...prev, [complaintId]: data.upvoted }));
      toast.success(data.upvoted ? 'Upvote added.' : 'Upvote removed.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update upvote.'));
    } finally {
      setUpvotingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 sm:text-3xl">Public Board</h1>
          <p className="mt-1 text-sm text-slate-600">
            Browse campus issues reported anonymously and upvote problems that affect you too. Harassment reports are
            always hidden here.
          </p>
        </div>
        <Link to="/submit" className="btn-primary shrink-0">
          + Submit Complaint
        </Link>
      </div>

      {/* Filters toolbar */}
      <div className="card p-4 sm:p-5">
        <div className="grid gap-3 lg:grid-cols-12">
          <form onSubmit={handleSearchSubmit} className="flex gap-2 lg:col-span-5">
            <label htmlFor="board-search" className="sr-only">
              Search complaints
            </label>
            <input
              id="board-search"
              type="search"
              placeholder="Search title or description..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="input-field"
            />
            <button type="submit" className="btn-navy shrink-0">
              Search
            </button>
          </form>

          <div className="grid gap-3 sm:grid-cols-3 lg:col-span-7">
            <div>
              <label htmlFor="board-category" className="sr-only">
                Category
              </label>
              <select
                id="board-category"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
                className="input-field"
              >
                <option value="all">All Categories</option>
                {PUBLIC_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="board-status" className="sr-only">
                Status
              </label>
              <select
                id="board-status"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
                className="input-field"
              >
                <option value="all">All Statuses</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="board-sort" className="sr-only">
                Sort by
              </label>
              <select
                id="board-sort"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="input-field"
              >
                <option value="recent">Most Recent</option>
                <option value="top">Top Upvoted</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <Loader label="Loading public complaints..." />
      ) : complaints.length === 0 ? (
        <EmptyState
          title="No complaints match these filters"
          description="Try clearing your search or choosing another category or status."
          action={
            <button type="button" onClick={handleResetFilters} className="btn-secondary">
              Reset Filters
            </button>
          }
        />
      ) : (
        <>
          <div className="flex items-center justify-between text-xs text-slate-500">
            <p>
              Showing <strong className="text-slate-700">{complaints.length}</strong> of{' '}
              <strong className="text-slate-700">{pagination.total}</strong> public complaints
            </p>
            {!isStudentVerified && (
              <p>
                <Link to="/verify" className="font-semibold text-teal-700 hover:underline">
                  Verify enrollment
                </Link>{' '}
                to upvote
              </p>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {complaints.map((item) => (
              <ComplaintCard
                key={item._id}
                complaint={item}
                onUpvote={handleUpvote}
                upvoting={upvotingId === item._id}
                isUpvoted={Boolean(upvotedMap[item._id])}
              />
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="btn-secondary px-3.5 py-2 text-xs"
              >
                Previous
              </button>
              <span className="text-sm font-medium text-slate-600">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="btn-secondary px-3.5 py-2 text-xs"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
