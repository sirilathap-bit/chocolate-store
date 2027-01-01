'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  Edit3,
  Plus,
  Trash2,
  X,
  Users,
  ShoppingBag
} from 'lucide-react';

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'staff' | 'user';
  created_at: string;
}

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

export default function AdminDashboardClient({
  currentUser
}: {
  currentUser: { id: string; name: string; email: string; role: string };
}) {
  const [tab, setTab] = useState<'users' | 'orders'>('users');
  const [users, setUsers] = useState<UserRow[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  // Create user form
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<'admin' | 'staff' | 'user'>('user');

  // Edit user state
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editUserForm, setEditUserForm] = useState({
    name: '',
    email: '',
    role: 'user' as 'admin' | 'staff' | 'user',
    password: ''
  });

  // Edit order state
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [editOrderForm, setEditOrderForm] = useState({
    status: 'pending',
    total_amount: 0,
    customer_email: ''
  });

  const flash = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3000);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [uRes, oRes] = await Promise.all([
        fetch('/api/admin/users'),
        fetch('/api/orders')
      ]);
      if (uRes.ok) {
        const uData = await uRes.json();
        setUsers(uData.users ?? []);
      }
      if (oRes.ok) {
        const oData = await oRes.json();
        setOrders(oData.orders ?? []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newName,
        email: newEmail,
        password: newPassword,
        role: newRole
      })
    });
    const data = await res.json();
    if (!res.ok) {
      flash(data?.error ?? 'Could not create user.');
      return;
    }
    setUsers((prev) => [data.user, ...prev]);
    setNewName('');
    setNewEmail('');
    setNewPassword('');
    setNewRole('user');
    flash(`Created ${data.user.email} (${data.user.role}).`);
  };

  const startEditUser = (u: UserRow) => {
    setEditingUserId(u.id);
    setEditUserForm({ name: u.name, email: u.email, role: u.role, password: '' });
  };

  const handleSaveUser = async (id: string) => {
    const payload: Record<string, string> = {
      name: editUserForm.name,
      email: editUserForm.email,
      role: editUserForm.role
    };
    if (editUserForm.password.trim().length >= 6) {
      payload.password = editUserForm.password.trim();
    }
    const res = await fetch(`/api/admin/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      flash(data?.error ?? 'Failed to update user.');
      return;
    }
    setUsers((prev) => prev.map((u) => (u.id === id ? data.user : u)));
    setEditingUserId(null);
    flash(`Updated ${data.user.email}.`);
  };

  const handleDeleteUser = async (u: UserRow) => {
    if (!confirm(`Delete user ${u.email}?`)) return;
    const res = await fetch(`/api/admin/users/${u.id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) {
      flash(data?.error ?? 'Failed to delete user.');
      return;
    }
    setUsers((prev) => prev.filter((item) => item.id !== u.id));
    flash(`Deleted ${u.email}.`);
  };

  const handleOrderStatus = async (orderId: string, status: string) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    const data = await res.json();
    if (!res.ok) {
      flash(data?.error ?? 'Failed to update order.');
      return;
    }
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: data.order.status } : o))
    );
    flash(`Order ${orderId.slice(0, 8)} → ${status.toUpperCase()}`);
  };

  const startEditOrder = (o: OrderRow) => {
    setEditingOrderId(o.id);
    setEditOrderForm({
      status: o.status,
      total_amount: o.total_amount,
      customer_email: o.customer_email ?? ''
    });
  };

  const handleSaveOrder = async (orderId: string) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editOrderForm)
    });
    const data = await res.json();
    if (!res.ok) {
      flash(data?.error ?? 'Failed to update order.');
      return;
    }
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: data.order.status,
              total_amount: data.order.total_amount,
              customer_email: data.order.customer_email
            }
          : o
      )
    );
    setEditingOrderId(null);
    flash(`Order ${orderId.slice(0, 8)} saved.`);
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm(`Delete order ${orderId.slice(0, 8)}?`)) return;
    const res = await fetch(`/api/orders/${orderId}`, { method: 'DELETE' });
    if (!res.ok) {
      flash('Failed to delete order.');
      return;
    }
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    flash(`Order ${orderId.slice(0, 8)} deleted.`);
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
            <div className="dash-eyebrow">VINTERLYS CONTROL</div>
            <h1 className="dash-title">Admin Dashboard</h1>
          </div>
        </div>
        <div className="dash-user-chip">
          <span>{currentUser.name}</span>
          <span className="role-badge role-admin">ADMIN</span>
        </div>
      </header>

      <div className="dash-tabs">
        <button
          type="button"
          className={tab === 'users' ? 'active' : ''}
          onClick={() => setTab('users')}
        >
          <Users size={15} />
          <span>Users &amp; Roles ({users.length})</span>
        </button>
        <button
          type="button"
          className={tab === 'orders' ? 'active' : ''}
          onClick={() => setTab('orders')}
        >
          <ShoppingBag size={15} />
          <span>All Orders ({orders.length})</span>
        </button>
      </div>

      {feedback && <div className="dash-toast">{feedback}</div>}

      {loading ? (
        <div className="dash-loading">Loading dashboard data...</div>
      ) : tab === 'users' ? (
        <div className="dash-section">
          <form className="dash-create-card" onSubmit={handleCreateUser}>
            <div className="dash-card-title">
              <Plus size={15} /> Create New User
            </div>
            <div className="dash-form-row">
              <input
                type="text"
                required
                placeholder="Full name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
              <input
                type="email"
                required
                placeholder="Email address"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Password (min 6)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <select
                value={newRole}
                onChange={(e) =>
                  setNewRole(e.target.value as 'admin' | 'staff' | 'user')
                }
              >
                <option value="user">user</option>
                <option value="staff">staff</option>
                <option value="admin">admin</option>
              </select>
              <button type="submit" className="dash-btn-gold">
                Create User
              </button>
            </div>
          </form>

          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Created</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isEditing = editingUserId === u.id;
                  return (
                    <tr key={u.id}>
                      <td>
                        {isEditing ? (
                          <input
                            className="dash-inline-input"
                            value={editUserForm.name}
                            onChange={(e) =>
                              setEditUserForm((f) => ({ ...f, name: e.target.value }))
                            }
                          />
                        ) : (
                          u.name
                        )}
                      </td>
                      <td>
                        {isEditing ? (
                          <input
                            className="dash-inline-input"
                            value={editUserForm.email}
                            onChange={(e) =>
                              setEditUserForm((f) => ({ ...f, email: e.target.value }))
                            }
                          />
                        ) : (
                          u.email
                        )}
                      </td>
                      <td>
                        {isEditing ? (
                          <select
                            className="dash-inline-input"
                            value={editUserForm.role}
                            onChange={(e) =>
                              setEditUserForm((f) => ({
                                ...f,
                                role: e.target.value as 'admin' | 'staff' | 'user'
                              }))
                            }
                          >
                            <option value="user">user</option>
                            <option value="staff">staff</option>
                            <option value="admin">admin</option>
                          </select>
                        ) : (
                          <span className={`role-badge role-${u.role}`}>
                            {u.role.toUpperCase()}
                          </span>
                        )}
                      </td>
                      <td className="dash-muted">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td>
                        <div className="dash-actions">
                          {isEditing ? (
                            <>
                              <input
                                type="password"
                                className="dash-inline-input"
                                style={{ width: 120 }}
                                placeholder="New pwd (opt)"
                                value={editUserForm.password}
                                onChange={(e) =>
                                  setEditUserForm((f) => ({
                                    ...f,
                                    password: e.target.value
                                  }))
                                }
                              />
                              <button
                                type="button"
                                className="dash-icon-btn save"
                                onClick={() => handleSaveUser(u.id)}
                                title="Save"
                              >
                                <Check size={14} />
                              </button>
                              <button
                                type="button"
                                className="dash-icon-btn"
                                onClick={() => setEditingUserId(null)}
                                title="Cancel"
                              >
                                <X size={14} />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                className="dash-icon-btn"
                                onClick={() => startEditUser(u)}
                                title="Edit user"
                              >
                                <Edit3 size={14} />
                              </button>
                              {u.id !== currentUser.id && (
                                <button
                                  type="button"
                                  className="dash-icon-btn danger"
                                  onClick={() => handleDeleteUser(u)}
                                  title="Delete user"
                                >
                                  <Trash2 size={14} />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="dash-orders-grid">
          {orders.map((o) => {
            const isEditing = editingOrderId === o.id;
            return (
              <div key={o.id} className="dash-order-card">
                <div className="dash-order-head">
                  <div>
                    <div className="dash-order-id">ORDER #{o.id.slice(0, 8)}</div>
                    <div className="dash-order-email">
                      {isEditing ? (
                        <input
                          className="dash-inline-input"
                          value={editOrderForm.customer_email}
                          onChange={(e) =>
                            setEditOrderForm((f) => ({
                              ...f,
                              customer_email: e.target.value
                            }))
                          }
                        />
                      ) : (
                        o.customer_email || 'Guest checkout'
                      )}
                    </div>
                  </div>
                  <div className="dash-order-right">
                    <span className={`status-badge status-${o.status}`}>
                      {o.status.toUpperCase()}
                    </span>
                    <div className="dash-order-total">
                      {isEditing ? (
                        <input
                          type="number"
                          className="dash-inline-input"
                          style={{ width: 96 }}
                          value={editOrderForm.total_amount}
                          onChange={(e) =>
                            setEditOrderForm((f) => ({
                              ...f,
                              total_amount: Number(e.target.value)
                            }))
                          }
                        />
                      ) : (
                        `₹${Number(o.total_amount).toLocaleString('en-IN')}`
                      )}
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
                      onClick={() => handleOrderStatus(o.id, 'accepted')}
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      className="dash-mini-btn reject"
                      onClick={() => handleOrderStatus(o.id, 'rejected')}
                    >
                      Reject
                    </button>
                    <select
                      className="dash-status-select"
                      value={isEditing ? editOrderForm.status : o.status}
                      onChange={(e) =>
                        isEditing
                          ? setEditOrderForm((f) => ({ ...f, status: e.target.value }))
                          : handleOrderStatus(o.id, e.target.value)
                      }
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="dash-actions">
                    {isEditing ? (
                      <>
                        <button
                          type="button"
                          className="dash-icon-btn save"
                          onClick={() => handleSaveOrder(o.id)}
                          title="Save order"
                        >
                          <Check size={14} />
                        </button>
                        <button
                          type="button"
                          className="dash-icon-btn"
                          onClick={() => setEditingOrderId(null)}
                          title="Cancel"
                        >
                          <X size={14} />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="dash-icon-btn"
                          onClick={() => startEditOrder(o)}
                          title="Edit order"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          className="dash-icon-btn danger"
                          onClick={() => handleDeleteOrder(o.id)}
                          title="Delete order"
                        >
                          <Trash2 size={14} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
