import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import { fetchAdminStats } from '../../api/admin.js';
import { getErrorMessage } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import Loader from '../../components/Loader.jsx';
import { CATEGORIES, STATUSES, formatCategory } from '../../utils/constants.js';

// Register only the Chart.js modules required by the Doughnut and Bar charts
ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { adminToken, admin } = useAuth();

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    fetchAdminStats(adminToken)
      .then((data) => {
        if (!cancelled) setStats(data);
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err, 'Failed to load analytics.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [adminToken]);

  if (loading) return <Loader label="Loading dashboard analytics..." />;

  if (error || !stats) {
    return (
      <div className="card p-6 text-center">
        <p className="text-sm font-semibold text-rose-800">{error || 'Unable to load dashboard.'}</p>
      </div>
    );
  }

  const categoryLabels = CATEGORIES.map((c) => formatCategory(c.value));
  const categoryValues = CATEGORIES.map((c) => stats.byCategory[c.value] || 0);

  const doughnutData = {
    labels: categoryLabels,
    datasets: [
      {
        label: 'Complaints',
        data: categoryValues,
        backgroundColor: [
          '#0d9488', // hostel - teal
          '#1e4d7b', // mess - navy blue
          '#14b8a6', // lab - light teal
          '#38bdf8', // academics - sky
          '#e11d48', // harassment - rose
          '#64748b', // other - slate
        ],
        borderColor: '#ffffff',
        borderWidth: 2,
      },
    ],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          boxWidth: 12,
          padding: 14,
          color: '#334155',
          font: { size: 12, family: 'Inter, sans-serif' },
        },
      },
    },
  };

  const barData = {
    labels: STATUSES,
    datasets: [
      {
        label: 'Number of Complaints',
        data: STATUSES.map((s) => stats.byStatus[s] || 0),
        backgroundColor: ['#64748b', '#0284c7', '#d97706', '#0d9488', '#e11d48'],
        borderRadius: 6,
        maxBarThickness: 56,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          precision: 0,
          color: '#475569',
        },
        grid: {
          color: '#e2e8f0',
        },
      },
      x: {
        ticks: { color: '#334155' },
        grid: { display: false },
      },
    },
  };

  const kpis = [
    { label: 'Total Complaints', value: stats.total, accent: 'border-t-navy-800', valueClass: 'text-navy-900' },
    { label: 'Open', value: stats.open, accent: 'border-t-amber-500', valueClass: 'text-amber-700' },
    { label: 'Resolved', value: stats.resolved, accent: 'border-t-teal-600', valueClass: 'text-teal-700' },
    { label: 'Rejected', value: stats.rejected, accent: 'border-t-rose-500', valueClass: 'text-rose-700' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 sm:text-3xl">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">
            Signed in as <strong className="text-navy-800">{admin?.name}</strong> ({admin?.department})
          </p>
        </div>
        <Link to="/admin/complaints" className="btn-primary shrink-0">
          Manage All Complaints
        </Link>
      </div>

      {/* 4 KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className={`card border-t-4 p-5 ${kpi.accent}`}>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {kpi.label}
            </p>
            <p className={`mt-2 text-3xl font-bold ${kpi.valueClass}`}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Exactly two Chart.js charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-base font-bold text-navy-900">Complaints by Category</h2>
          <p className="mt-0.5 text-xs text-slate-500">Distribution across all 6 grievance categories</p>
          <div className="mt-4 h-72">
            <Doughnut data={doughnutData} options={doughnutOptions} />
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-base font-bold text-navy-900">Complaints by Status</h2>
          <p className="mt-0.5 text-xs text-slate-500">Current counts at each stage of the workflow</p>
          <div className="mt-4 h-72">
            <Bar data={barData} options={barOptions} />
          </div>
        </div>
      </div>
    </div>
  );
}
