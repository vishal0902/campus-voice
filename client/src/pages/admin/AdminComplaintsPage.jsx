import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { fetchAdminComplaints } from '../../api/admin.js';
import { getErrorMessage } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import PriorityBadge from '../../components/PriorityBadge.jsx';
import Loader from '../../components/Loader.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { CATEGORIES, STATUSES, PRIORITIES, DEPARTMENTS, formatCategory, formatDate } from '../../utils/constants.js';

export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [status, setStatus] = useState('all');
  const [category, setCategory] = useState('all');
  const [priority, setPriority] = useState('all');
  const [department, setDepartment] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { adminToken } = useAuth();

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminComplaints(
        { status, category, priority, department, search, page, limit: 10 },
        adminToken
      );
      setComplaints(data.complaints);
      setPagination(data.pagination);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to fetch complaints.'));
    } finally {
      setLoading(false);
    }
  }, [status, category, priority, department, search, page, adminToken]);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  function handleReset() {
    setStatus('all');
    setCategory('all');
    setPriority('all');
    setDepartment('all');
    setSearchInput('');
    setSearch('');
    setPage(1);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 sm:text-3xl">Manage Complaints</h1>
          <p className="mt-1 text-sm text-slate-600">
            Includes public submissions and confidential harassment reports.
          </p>
        </div>
        <Link to="/admin/dashboard" className="btn-secondary shrink-0">
          ← Dashboard
        </Link>
      </div>

      {/* Filter bar */}
      <div className="card p-4 sm:p-5 space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col gap-2 sm:flex-row">
          <label htmlFor="admin-search" className="sr-only">
            Search complaints
          </label>
          <input
            id="admin-search"
            type="search"
            placeholder="Search by title or description..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="input-field"
          />
          <button type="submit" className="btn-navy shrink-0">
            Search
          </button>
          <button type="button" onClick={handleReset} className="btn-secondary shrink-0">
            Reset
          </button>
        </form>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select
            aria-label="Filter by status"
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

          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="input-field"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {formatCategory(c.value)}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by priority"
            value={priority}
            onChange={(e) => {
              setPriority(e.target.value);
              setPage(1);
            }}
            className="input-field"
          >
            <option value="all">All Priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by department"
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setPage(1);
            }}
            className="input-field"
          >
            <option value="all">All Departments</option>
            <option value="unassigned">Unassigned</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <Loader label="Loading complaints table..." />
      ) : complaints.length === 0 ? (
        <EmptyState
          title="No matching complaints"
          description="Try resetting your filters or broadening the search."
          action={
            <button type="button" onClick={handleReset} className="btn-secondary">
              Clear Filters
            </button>
          }
        />
      ) : (
        <>
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-navy-50 text-xs font-semibold uppercase tracking-wider text-navy-800">
                  <tr>
                    <th className="px-4 py-3">Complaint</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {complaints.map((item) => (
                    <tr key={item._id} className="transition hover:bg-slate-50">
                      <td className="max-w-xs px-4 py-3.5">
                        <Link
                          to={`/admin/complaints/${item._id}`}
                          className="font-semibold text-navy-900 hover:text-teal-700"
                        >
                          {item.title}
                        </Link>
                        {!item.isPublic && (
                          <span className="ml-2 inline-flex rounded bg-navy-800 px-1.5 py-0.5 text-[10px] font-semibold text-teal-200">
                            Private
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                        {formatCategory(item.category)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <PriorityBadge priority={item.priority} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                        {item.department || '—'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500">
                        {formatDate(item.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <Link
                          to={`/admin/complaints/${item._id}`}
                          className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 transition hover:bg-teal-600 hover:text-white"
                        >
                          Open
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
            <p className="text-xs">
              Showing {complaints.length} of {pagination.total} complaints
            </p>
            {pagination.totalPages > 1 && (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="btn-secondary px-3 py-1.5 text-xs"
                >
                  Previous
                </button>
                <span className="text-xs font-medium">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="btn-secondary px-3 py-1.5 text-xs"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
