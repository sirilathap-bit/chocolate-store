'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ShoppingBag } from 'lucide-react';

interface OrderItemRow {
  id: string;
  name: string;
  subtitle: string;
  unit_price: number;
  qty: number;
}

interface OrderRow {
  id: string;
  customer_email: string | null;
  total_amount: number;
  status: string;
  created_at: string;
  items: OrderItemRow[];
}

const ORDER_STATUSES = [
  'pending',
  'accepted',
  'preparing',
  'shipped',
  'delivered',
  'rejected',
  'cancelled'
];

export default function StaffDashboardClient({
  currentUser
}: {
  currentUser: { id: string; name: string; email: string; role: string };
}) {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  const flash = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3000);
  };

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/orders');
        if (res.ok) {
          const data = await res.json();
          setOrders(data.orders ?? []);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleStatusChange = async (orderId: string, status: string) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    const data = await res.json();
    if (!res.ok) {
      flash(data?.error ?? 'Could not update order status.');
      return;
    }
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: data.order.status } : o))
    );
    flash(`Order #${orderId.slice(0, 8)} → ${status.toUpperCase()}`);
  };

  return (
    <div className="dash-page">
      <header className="dash-header">
        <div className="dash-header-left">
          <Link href="/" className="dash-back-link">
            <ArrowLeft size={14} />
            <span>Home</span>
          </Link>
          <div>
            <div className="dash-eyebrow">VINTERLYS FULFILLMENT</div>
            <h1 className="dash-title">Staff Dashboard</h1>
          </div>
        </div>
        <div className="dash-user-chip">
          <span>{currentUser.name}</span>
          <span className={`role-badge role-${currentUser.role}`}>
            {currentUser.role.toUpperCase()}
          </span>
        </div>
      </header>

      <div className="dash-section-heading">
        <ShoppingBag size={16} />
        <span>Orders Queue ({orders.length})</span>
      </div>

      {feedback && <div className="dash-toast">{feedback}</div>}

      {loading ? (
        <div className="dash-loading">Loading orders...</div>
      ) : orders.length === 0 ? (
        <div className="dash-loading">No orders yet.</div>
      ) : (
        <div className="dash-orders-grid">
          {orders.map((o) => (
            <div key={o.id} className="dash-order-card">
              <div className="dash-order-head">
                <div>
                  <div className="dash-order-id">ORDER #{o.id.slice(0, 8)}</div>
                  <div className="dash-order-email">
                    {o.customer_email || 'Guest checkout'}
                  </div>
                </div>
                <div className="dash-order-right">
                  <span className={`status-badge status-${o.status}`}>
                    {o.status.toUpperCase()}
                  </span>
                  <div className="dash-order-total">
                    ₹{Number(o.total_amount).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              <ul className="dash-order-items">
                {(o.items ?? []).map((item) => (
                  <li key={item.id}>
                    <span>
                      {item.qty}× {item.name}{' '}
                      <em className="dash-muted">({item.subtitle})</em>
                    </span>
                    <span>₹{(item.unit_price * item.qty).toLocaleString('en-IN')}</span>
                  </li>
                ))}
              </ul>

              <div className="dash-order-controls">
                <div className="dash-btn-group">
                  <button
                    type="button"
                    className="dash-mini-btn accept"
                    onClick={() => handleStatusChange(o.id, 'accepted')}
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    className="dash-mini-btn reject"
                    onClick={() => handleStatusChange(o.id, 'rejected')}
                  >
                    Reject
                  </button>
                  <select
                    className="dash-status-select"
                    value={o.status}
                    onChange={(e) => handleStatusChange(o.id, e.target.value)}
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <span className="dash-muted">
                  {new Date(o.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
