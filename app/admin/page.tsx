'use client';

import { useEffect, useState } from 'react';
import { KeyRound, Package, IndianRupee, Clock3, RefreshCw } from 'lucide-react';

interface Order {
  id: string;
  registrationCode: string;
  donorName: string;
  email: string;
  phone: string;
  packageName: string;
  sampleCount: number;
  estimatedDonorPayout: number;
  totalAmount: number;
  transactionId: string;
  registrationStatus: string;
  paymentStatus: string;
  submittedAt: string;
}

interface DashboardData {
  orders: Order[];
  activeUsers?: Array<{
    registrationCode: string;
    fullName: string;
    email: string;
    phone: string;
    currentStep: number;
    maxStepReached: number;
    stepName: string;
    progressStatus: string;
    updatedAt: string;
  }>;
  summary: {
    total: number;
    inProgress: number;
    underVerification: number;
    approved: number;
    paymentRejected: number;
  };
}

export default function AdminDashboardPage() {
  const [dashboardKey, setDashboardKey] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    const savedKey = sessionStorage.getItem('admin_dashboard_key');
    if (savedKey) {
      setDashboardKey(savedKey);
      void loadOrders(savedKey);
    }
  }, []);

  const loadOrders = async (key: string) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/admin/registrations', {
        headers: { 'x-admin-key': key },
        cache: 'no-store',
      });
      const body = await response.json();
      if (!response.ok) {
        throw new Error(String(body.error || 'Unable to load dashboard.'));
      }
      setData(body as DashboardData);
      setAuthenticated(true);
      sessionStorage.setItem('admin_dashboard_key', key);
    } catch (caught) {
      setAuthenticated(false);
      setError(caught instanceof Error ? caught.message : 'Unable to load dashboard.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (event: React.FormEvent) => {
    event.preventDefault();
    void loadOrders(dashboardKey);
  };

  if (!authenticated) {
    return (
      <div className="px-4 pt-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
            <KeyRound className="h-6 w-6" />
          </div>
          <h1 className="mt-3 text-xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="mt-1 text-xs text-slate-600">Enter the dashboard key to view orders.</p>
          <form onSubmit={handleLogin} className="mt-4 space-y-3">
            <input
              type="password"
              value={dashboardKey}
              onChange={(event) => setDashboardKey(event.target.value)}
              placeholder="Dashboard key"
              className="min-h-[50px] w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-base"
            />
            {error && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={loading || !dashboardKey}
              className="min-h-[50px] w-full rounded-2xl bg-sky-600 px-4 text-sm font-bold text-white disabled:opacity-50"
            >
              {loading ? 'Checking...' : 'View Orders'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 px-4 pt-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-sky-600">Admin</p>
          <h1 className="text-xl font-bold text-slate-900">Registration Orders</h1>
        </div>
        <button
          type="button"
          onClick={() => void loadOrders(dashboardKey)}
          disabled={loading}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700"
          aria-label="Refresh orders"
        >
          <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {data && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <SummaryCard label="Total" value={data.summary.total} icon={Package} />
            <SummaryCard
              label="In Progress"
              value={data.summary.inProgress}
              icon={Clock3}
            />
            <SummaryCard
              label="Under Review"
              value={data.summary.underVerification}
              icon={Clock3}
            />
            <SummaryCard label="Approved" value={data.summary.approved} icon={IndianRupee} />
            <SummaryCard
              label="Payment Rejected"
              value={data.summary.paymentRejected}
              icon={IndianRupee}
            />
          </div>

          {data.activeUsers && (
            <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4">
              <p className="text-sm font-bold text-sky-900">
                Users in Progress ({data.activeUsers.length})
              </p>
              {data.activeUsers.length === 0 ? (
                <p className="mt-2 text-xs text-sky-800">No users are currently filling the form.</p>
              ) : (
                <div className="mt-3 space-y-2">
                  {data.activeUsers.map((user) => (
                    <div key={user.registrationCode} className="rounded-xl bg-white p-3 text-xs">
                      <div className="flex justify-between gap-3">
                        <span className="font-bold text-slate-900">
                          {user.fullName || 'Name not entered'}
                        </span>
                        <span className="font-bold text-sky-700">
                          Step {user.currentStep} / 3 • {user.stepName}
                        </span>
                      </div>
                      <p className="mt-1 text-slate-500">
                        {user.email || 'Email not entered'} • {user.phone || 'Phone not entered'}
                      </p>
                      <div className="mt-2 flex justify-between text-[10px] text-slate-500">
                        <span>Maximum step reached: {user.maxStepReached}/3</span>
                        <span>
                          Updated:{' '}
                          {user.updatedAt
                            ? new Date(user.updatedAt).toLocaleString('en-IN')
                            : '—'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="space-y-3">
            {data.orders.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center text-sm text-slate-500">
                No registration orders yet.
              </div>
            ) : (
              data.orders.map((order) => (
                <article key={order.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{order.donorName}</p>
                      <p className="mt-0.5 font-mono text-xs text-sky-700">{order.registrationCode}</p>
                    </div>
                    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-900">
                      {order.registrationStatus}
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                    <Info label="Package" value={order.packageName} />
                    <Info label="Samples" value={String(order.sampleCount)} />
                    <Info label="Amount" value={`₹${order.totalAmount}`} />
                    <Info label="UTR" value={order.transactionId || '—'} />
                    <Info label="Payment" value={order.paymentStatus} />
                    <Info
                      label="Submitted"
                      value={order.submittedAt ? new Date(order.submittedAt).toLocaleDateString('en-IN') : '—'}
                    />
                  </div>
                </article>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}

function SummaryCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: typeof Package;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3">
      <Icon className="h-4 w-4 text-sky-600" />
      <p className="mt-2 text-xl font-bold text-slate-900">{value}</p>
      <p className="text-[11px] font-medium text-slate-500">{label}</p>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 px-2.5 py-2">
      <span className="block text-[10px] text-slate-500">{label}</span>
      <span className="mt-0.5 block break-all font-semibold text-slate-800">{value}</span>
    </div>
  );
}
