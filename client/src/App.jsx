
import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "./context/AuthContext";
import LoginPage from "./components/LoginPage";
import * as ordersApi from "./api/orders";
import * as shippersApi from "./api/shippers";
import * as dashboardApi from "./api/dashboard";
import * as customersApi from "./api/customers";
import { STATUS_MAP, PIPELINE_STEPS, isInTransitGroup } from "./utils/status";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Sans:wght@300;400;500;600;700&display=swap');

  :root {
    --bg: #f4f6f9;
    --surface: #ffffff;
    --surface2: #f8fafc;
    --surface3: #eef2f7;
    --border: #e2e8f0;
    --accent: #2563eb;
    --accent2: #1e40af;
    --accent3: #f59e0b;
    --green: #059669;
    --red: #dc2626;
    --text: #0f172a;
    --muted: #64748b;
    --mono: 'Space Mono', monospace;
    --sans: 'DM Sans', sans-serif;
    --shadow: 0 1px 3px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04);
    --shadow-md: 0 4px 12px rgba(15, 23, 42, 0.08);
  }

  * { margin: 0; padding: 0; box-sizing: border-box; }

  body {
    font-family: var(--sans);
    background: var(--bg);
    color: var(--text);
    min-height: 100vh;
  }

  .app { display: flex; min-height: 100vh; }

  /* SIDEBAR */
  .sidebar {
    width: 240px;
    background: var(--surface);
    border-right: 1px solid var(--border);
    box-shadow: var(--shadow);
    display: flex;
    flex-direction: column;
    position: fixed;
    height: 100vh;
    z-index: 100;
  }

  .logo {
    padding: 24px 20px;
    border-bottom: 1px solid var(--border);
  }

  .logo-mark {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 4px;
  }

  .logo-icon {
    width: 32px; height: 32px;
    background: linear-gradient(135deg, #2563eb, #1e40af);
    border-radius: 10px;
    box-shadow: var(--shadow);
    display: flex; align-items: center; justify-content: center;
    font-size: 16px;
  }

  .logo-text {
    font-family: var(--mono);
    font-size: 14px;
    font-weight: 700;
    letter-spacing: 0.05em;
    color: var(--text);
  }

  .logo-sub {
    font-size: 10px;
    color: var(--muted);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    padding-left: 42px;
  }

  .nav { flex: 1; padding: 16px 12px; }

  .nav-section {
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: var(--muted);
    padding: 8px 8px 6px;
    margin-top: 8px;
  }

  .nav-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 8px;
    cursor: pointer;
    font-size: 13.5px;
    color: var(--muted);
    transition: all 0.15s;
    margin-bottom: 2px;
    border: 1px solid transparent;
  }

  .nav-item:hover { background: var(--surface2); color: var(--text); }

  .nav-item.active {
    background: rgba(37,99,235,0.08);
    color: var(--accent);
    border-color: rgba(37,99,235,0.15);
  }

  .nav-item .icon { font-size: 16px; width: 20px; text-align: center; }
  .nav-item .badge {
    margin-left: auto;
    background: var(--accent);
    color: var(--bg);
    font-family: var(--mono);
    font-size: 10px;
    padding: 1px 6px;
    border-radius: 20px;
    font-weight: 700;
  }

  .sidebar-footer {
    padding: 16px;
    border-top: 1px solid var(--border);
    font-size: 12px;
    color: var(--muted);
  }

  .user-card {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .avatar {
    width: 32px; height: 32px;
    border-radius: 50%;
    background: linear-gradient(135deg, var(--accent2), var(--accent));
    display: flex; align-items: center; justify-content: center;
    font-size: 13px;
    font-weight: 700;
    color: white;
    flex-shrink: 0;
  }

  /* MAIN */
  .main { margin-left: 240px; flex: 1; display: flex; flex-direction: column; }

  .topbar {
    height: 60px;
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    padding: 0 28px;
    gap: 16px;
    background: var(--surface);
    position: sticky;
    top: 0;
    z-index: 50;
  }

  .topbar-title {
    font-size: 15px;
    font-weight: 600;
    flex: 1;
  }

  .search-box {
    display: flex;
    align-items: center;
    gap: 8px;
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 7px 14px;
    width: 260px;
  }

  .search-box input {
    background: none;
    border: none;
    outline: none;
    font-family: var(--sans);
    font-size: 13px;
    color: var(--text);
    width: 100%;
  }

  .search-box input::placeholder { color: var(--muted); }

  .btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    border-radius: 8px;
    font-family: var(--sans);
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.15s;
    border: none;
  }

  .btn-primary {
    background: linear-gradient(135deg, #2563eb, #1d4ed8);
    color: #fff;
    box-shadow: var(--shadow);
    border: none;
  }

  .btn-primary:hover { background: linear-gradient(135deg, #1d4ed8, #1e40af); filter: brightness(1.05); }

  .btn-ghost {
    background: transparent;
    color: var(--muted);
    border: 1px solid var(--border);
  }

  .btn-ghost:hover { color: var(--text); background: var(--surface2); }

  .btn-danger {
    background: rgba(239,68,68,0.1);
    color: var(--red);
    border: 1px solid rgba(239,68,68,0.2);
  }

  .content { padding: 28px; flex: 1; }

  /* STATS ROW */
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    margin-bottom: 28px;
  }

  .stat-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 20px;
    position: relative;
    overflow: hidden;
  }

  .stat-card::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 2px;
  }

  .stat-card.cyan::before { background: var(--accent); }
  .stat-card.purple::before { background: var(--accent2); }
  .stat-card.amber::before { background: var(--accent3); }
  .stat-card.green::before { background: var(--green); }

  .stat-label {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: var(--muted);
    margin-bottom: 10px;
  }

  .stat-value {
    font-family: var(--mono);
    font-size: 28px;
    font-weight: 700;
    line-height: 1;
    margin-bottom: 8px;
  }

  .stat-sub {
    font-size: 12px;
    color: var(--muted);
  }

  .stat-icon {
    position: absolute;
    top: 16px; right: 16px;
    font-size: 22px;
    opacity: 0.3;
  }

  /* TABLE */
  .table-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    overflow: hidden;
  }

  .table-header {
    display: flex;
    align-items: center;
    padding: 18px 22px;
    border-bottom: 1px solid var(--border);
    gap: 12px;
  }

  .table-title { font-size: 14px; font-weight: 600; flex: 1; }

  .filter-tabs {
    display: flex;
    gap: 4px;
    background: var(--surface2);
    border-radius: 8px;
    padding: 3px;
  }

  .filter-tab {
    padding: 5px 12px;
    border-radius: 6px;
    font-size: 12px;
    cursor: pointer;
    color: var(--muted);
    transition: all 0.15s;
  }

  .filter-tab.active {
    background: var(--surface3);
    color: var(--text);
    font-weight: 500;
  }

  table { width: 100%; border-collapse: collapse; }

  thead tr { border-bottom: 1px solid var(--border); }

  th {
    text-align: left;
    font-family: var(--mono);
    font-size: 10px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--muted);
    padding: 12px 22px;
    font-weight: 400;
  }

  td {
    padding: 14px 22px;
    font-size: 13.5px;
    border-bottom: 1px solid rgba(37,42,56,0.5);
    vertical-align: middle;
  }

  tr:last-child td { border-bottom: none; }

  tr:hover td { background: rgba(255,255,255,0.015); }

  .order-id {
    font-family: var(--mono);
    font-size: 12px;
    color: var(--accent);
  }

  /* STATUS BADGES */
  .badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 10px;
    border-radius: 20px;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .badge-dot {
    width: 5px; height: 5px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .badge.pending {
    background: #fef3c7;
    color: #b45309;
    border: 1px solid #fde68a;
  }

  .badge.pending .badge-dot { background: var(--accent3); animation: pulse 1.5s infinite; }

  .badge.shipping {
    background: #dbeafe;
    color: #1d4ed8;
    border: 1px solid #bfdbfe;
  }

  .badge.shipping .badge-dot { background: var(--accent); animation: pulse 1s infinite; }

  .badge.delivered {
    background: #d1fae5;
    color: #047857;
    border: 1px solid #a7f3d0;
  }

  .badge.delivered .badge-dot { background: var(--green); }

  .badge.cancelled {
    background: #fee2e2;
    color: #b91c1c;
    border: 1px solid #fecaca;
  }

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.3; }
  }

  /* ACTIONS */
  .action-btn {
    padding: 5px 10px;
    border-radius: 6px;
    border: 1px solid var(--border);
    background: var(--surface2);
    color: var(--muted);
    font-size: 12px;
    cursor: pointer;
    transition: all 0.15s;
    margin-right: 4px;
  }

  .action-btn:hover { color: var(--text); border-color: var(--accent); }

  /* MODAL */
  .overlay {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.7);
    backdrop-filter: blur(4px);
    z-index: 200;
    display: flex;
    align-items: center;
    justify-content: center;
    animation: fadeIn 0.15s;
  }

  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }

  .modal {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 16px;
    width: 560px;
    max-height: 90vh;
    overflow-y: auto;
    animation: slideUp 0.2s;
    box-shadow: var(--shadow-md);
  }

  .modal-header {
    padding: 22px 24px;
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .modal-header h3 { font-size: 15px; font-weight: 600; flex: 1; }

  .modal-body { padding: 24px; }

  .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px; }
  .form-group { margin-bottom: 16px; }
  .form-group.full { grid-column: 1/-1; }

  label {
    display: block;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--muted);
    margin-bottom: 6px;
  }

  input, select, textarea {
    width: 100%;
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 10px 14px;
    font-family: var(--sans);
    font-size: 13.5px;
    color: var(--text);
    outline: none;
    transition: border-color 0.15s;
  }

  input:focus, select:focus, textarea:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px rgba(37,99,235,0.15);
  }

  select option { background: var(--surface2); }
  textarea { resize: vertical; min-height: 80px; }

  .modal-footer {
    padding: 18px 24px;
    border-top: 1px solid var(--border);
    display: flex;
    gap: 10px;
    justify-content: flex-end;
  }

  /* MAP SECTION */
  .two-col {
    display: grid;
    grid-template-columns: 1fr 340px;
    gap: 20px;
    margin-top: 28px;
  }

  .map-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    overflow: hidden;
  }

  .map-header {
    padding: 16px 22px;
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 14px;
    font-weight: 600;
  }

  .live-dot {
    width: 8px; height: 8px;
    background: var(--green);
    border-radius: 50%;
    animation: pulse 1.5s infinite;
    box-shadow: 0 0 0 0 rgba(16,185,129,0.4);
  }

  .map-container {
    height: 380px;
    background: var(--surface2);
    position: relative;
    overflow: hidden;
  }

  /* Fake map using CSS art */
  .fake-map {
    width: 100%;
    height: 100%;
    background:
      linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px),
      #0d111a;
    background-size: 40px 40px;
    position: relative;
  }

  .map-road-h {
    position: absolute;
    background: rgba(255,255,255,0.06);
    height: 2px;
    width: 100%;
    left: 0;
  }

  .map-road-v {
    position: absolute;
    background: rgba(255,255,255,0.06);
    width: 2px;
    height: 100%;
    top: 0;
  }

  .map-pin {
    position: absolute;
    transform: translate(-50%, -100%);
    display: flex;
    flex-direction: column;
    align-items: center;
    cursor: pointer;
  }

  .pin-head {
    width: 28px; height: 28px;
    border-radius: 50% 50% 50% 0;
    transform: rotate(-45deg);
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: var(--shadow-md);
    font-size: 12px;
    transition: transform 0.2s;
  }

  .map-pin:hover .pin-head { transform: rotate(-45deg) scale(1.2); }

  .pin-head span { transform: rotate(45deg); display: block; }

  .pin-label {
    background: rgba(0,0,0,0.8);
    border: 1px solid var(--border);
    border-radius: 6px;
    padding: 3px 8px;
    font-size: 10px;
    font-family: var(--mono);
    white-space: nowrap;
    margin-top: 4px;
  }

  .map-route {
    position: absolute;
    top: 0; left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }

  /* SHIPPER LIST */
  .shipper-list { display: flex; flex-direction: column; gap: 10px; padding: 14px; }

  .shipper-card {
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 14px;
    cursor: pointer;
    transition: all 0.15s;
  }

  .shipper-card:hover { border-color: var(--accent); background: var(--surface3); }

  .shipper-top {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 8px;
  }

  .shipper-name { font-size: 13px; font-weight: 600; flex: 1; }

  .shipper-meta {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
    font-size: 11px;
    color: var(--muted);
  }

  .shipper-meta span { display: flex; align-items: center; gap: 4px; }

  /* STATUS PIPELINE */
  .pipeline {
    display: flex;
    align-items: center;
    gap: 0;
    margin: 20px 0;
    padding: 20px 24px;
    background: var(--surface2);
    border-radius: 10px;
    border: 1px solid var(--border);
  }

  .pipeline-step {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;
  }

  .pipeline-step:not(:last-child)::after {
    content: '';
    position: absolute;
    top: 20px;
    left: 60%;
    width: 80%;
    height: 2px;
    background: var(--border);
  }

  .pipeline-step.done:not(:last-child)::after { background: var(--accent); }

  .step-circle {
    width: 40px; height: 40px;
    border-radius: 50%;
    border: 2px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    background: var(--surface);
    margin-bottom: 8px;
    position: relative;
    z-index: 1;
    transition: all 0.3s;
  }

  .pipeline-step.done .step-circle {
    border-color: var(--accent);
    background: rgba(37,99,235,0.1);
    box-shadow: 0 0 12px rgba(37,99,235,0.2);
  }

  .pipeline-step.active .step-circle {
    border-color: var(--accent3);
    background: rgba(245,158,11,0.1);
    animation: glowPulse 2s infinite;
  }

  @keyframes glowPulse {
    0%, 100% { box-shadow: 0 0 8px rgba(245,158,11,0.2); }
    50% { box-shadow: 0 0 20px rgba(245,158,11,0.5); }
  }

  .step-label {
    font-size: 11px;
    text-align: center;
    color: var(--muted);
    letter-spacing: 0.04em;
  }

  .pipeline-step.done .step-label,
  .pipeline-step.active .step-label { color: var(--text); font-weight: 500; }

  /* TOAST */
  .toast-container {
    position: fixed;
    bottom: 24px;
    right: 24px;
    z-index: 999;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .toast {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 14px 18px;
    font-size: 13px;
    display: flex;
    align-items: center;
    gap: 10px;
    animation: slideUp 0.2s;
    box-shadow: var(--shadow-md);
    min-width: 280px;
  }

  .toast.success { border-left: 3px solid var(--green); }
  .toast.info { border-left: 3px solid var(--accent); }

  /* EMPTY */
  .empty {
    text-align: center;
    padding: 60px 20px;
    color: var(--muted);
    font-size: 14px;
  }

  .empty-icon { font-size: 40px; margin-bottom: 12px; opacity: 0.4; }

  /* SCROLLBAR */
  ::-webkit-scrollbar { width: 5px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 4px; }

  /* Responsive */
  @media (max-width: 1200px) {
    .stats-grid { grid-template-columns: repeat(2,1fr); }
    .two-col { grid-template-columns: 1fr; }
  }

  /* LOGIN */
  .login-page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--bg);
    padding: 24px;
  }
  .login-card {
    width: 100%;
    max-width: 400px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 32px 28px;
    box-shadow: var(--shadow-md);
  }
  .login-logo {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 28px;
  }
  .login-logo-icon {
    width: 44px; height: 44px;
    background: var(--accent);
    border-radius: 12px;
    display: flex; align-items: center; justify-content: center;
    font-size: 22px;
  }
  .login-title {
    font-family: var(--mono);
    font-weight: 700;
    font-size: 18px;
  }
  .login-sub {
    font-size: 11px;
    color: var(--muted);
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .login-form {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .login-form label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 13px;
    color: var(--muted);
  }
  .login-form input {
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 12px 14px;
    color: var(--text);
    font-size: 14px;
    outline: none;
  }
  .login-form input:focus {
    border-color: var(--accent);
  }
  .login-error {
    background: rgba(239,68,68,0.12);
    border: 1px solid rgba(239,68,68,0.3);
    color: var(--red);
    padding: 10px 12px;
    border-radius: 8px;
    font-size: 13px;
  }
  .login-btn {
    width: 100%;
    padding: 12px;
    margin-top: 4px;
  }
  .login-hint {
    margin-top: 20px;
    text-align: center;
    font-size: 11px;
    color: var(--muted);
  }
  .loading-screen {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--muted);
    font-size: 14px;
  }
  .btn-logout {
    background: transparent;
    border: 1px solid var(--border);
    color: var(--muted);
    padding: 6px 12px;
    border-radius: 8px;
    cursor: pointer;
    font-size: 12px;
  }
  .btn-logout:hover { color: var(--text); border-color: var(--text); }
`;

const fmtMoney = (v) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(Number(v) || 0);

function StatusBadge({ status }) {
  const s = STATUS_MAP[status] || STATUS_MAP.pending;
  return (
    <span className={`badge ${s.color}`}>
      <span className="badge-dot" />
      {s.label}
    </span>
  );
}

function Toast({ toasts }) {
  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type}`}>
          <span>{t.icon}</span>
          <span>{t.msg}</span>
        </div>
      ))}
    </div>
  );
}

function Pipeline({ status }) {
  const idx = PIPELINE_STEPS.findIndex((s) => s.key === status);
  const failed = status === "failed" || status === "cancelled";
  return (
    <div className="pipeline">
      {PIPELINE_STEPS.map((s, i) => (
        <div
          key={s.key}
          className={`pipeline-step ${failed ? "" : i < idx ? "done" : i === idx ? "active" : ""}`}
        >
          <div className="step-circle">{s.icon}</div>
          <div className="step-label">{s.label}</div>
        </div>
      ))}
    </div>
  );
}

function DashboardPage({ stats, orders, loading }) {
  if (loading) return <div className="loading-screen">Đang tải dashboard...</div>;
  const cards = [
    { label: "Tổng đơn", value: stats?.total_orders ?? 0, icon: "📦" },
    { label: "Chờ xử lý", value: stats?.pending_orders ?? 0, icon: "⏳" },
    { label: "Đang giao", value: stats?.in_transit_orders ?? 0, icon: "🚚" },
    { label: "Giao hôm nay", value: stats?.delivered_today ?? 0, icon: "✅" },
    { label: "Thất bại / Hủy", value: (stats?.failed_orders ?? 0) + (stats?.cancelled_orders ?? 0), icon: "⚠️" },
    { label: "Shipper rảnh", value: `${stats?.available_shippers ?? 0}/${stats?.total_shippers ?? 0}`, icon: "🛵" },
    { label: "Khách hàng", value: stats?.total_customers ?? 0, icon: "👥" },
    { label: "COD hôm nay", value: fmtMoney(stats?.total_cod_today ?? 0), icon: "💰" },
    { label: "Phí ship hôm nay", value: fmtMoney(stats?.total_shipping_fee_today ?? 0), icon: "💵" },
  ];
  const recent = (orders || []).slice(0, 8);
  return (
    <div>
      <div className="stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(160px,1fr))", gap: 12, marginBottom: 24 }}>
        {cards.map((c) => (
          <div key={c.label} className="stat-card" style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 16, boxShadow: "var(--shadow)" }}>
            <div style={{ fontSize: 22, marginBottom: 8 }}>{c.icon}</div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>{c.value}</div>
            <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>{c.label}</div>
          </div>
        ))}
      </div>
      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 16 }}>
        <div style={{ fontWeight: 600, marginBottom: 12 }}>Đơn hàng gần đây</div>
        <table className="table" style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ color: "var(--muted)", textAlign: "left" }}>
              <th style={{ padding: "8px 6px" }}>Mã đơn</th>
              <th style={{ padding: "8px 6px" }}>Trạng thái</th>
              <th style={{ padding: "8px 6px" }}>Địa chỉ giao</th>
              <th style={{ padding: "8px 6px" }}>COD</th>
              <th style={{ padding: "8px 6px" }}>Ngày tạo</th>
            </tr>
          </thead>
          <tbody>
            {recent.map((o) => (
              <tr key={o.id} style={{ borderTop: "1px solid var(--border)" }}>
                <td style={{ padding: "10px 6px", fontFamily: "var(--mono)", fontSize: 12 }}>{o.order_code}</td>
                <td style={{ padding: "10px 6px" }}><StatusBadge status={o.status} /></td>
                <td style={{ padding: "10px 6px", maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{o.delivery_address}</td>
                <td style={{ padding: "10px 6px" }}>{fmtMoney(o.cod_amount)}</td>
                <td style={{ padding: "10px 6px", color: "var(--muted)", fontSize: 12 }}>{new Date(o.created_at).toLocaleString("vi-VN")}</td>
              </tr>
            ))}
            {!recent.length && (
              <tr><td colSpan={5} style={{ padding: 16, color: "var(--muted)" }}>Chưa có đơn hàng</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function OrdersPage({ orders, shippers, customers, onRefresh, toast }) {
  const [showCreate, setShowCreate] = useState(false);
  const [selected, setSelected] = useState(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);

  const filtered = orders.filter((o) => {
    if (statusFilter && o.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      const hay = `${o.order_code} ${o.delivery_address || ""} ${o.customer?.name || ""} ${o.package_description || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const handleCreate = async (form) => {
    setBusy(true);
    try {
      let customerId = form.customer_id ? Number(form.customer_id) : null;
      if (!customerId && form.customer_name) {
        const c = await customersApi.createCustomer({
          name: form.customer_name,
          phone: form.phone || "0000000000",
          address: form.delivery_address || form.to || "N/A",
          city: "TP. Hồ Chí Minh",
        });
        customerId = c.id;
      }
      if (!customerId) throw new Error("Chọn hoặc nhập khách hàng");
      await ordersApi.createOrder({
        customer_id: customerId,
        pickup_address: form.pickup_address || form.from || "Kho trung tâm",
        delivery_address: form.delivery_address || form.to,
        package_description: form.item || form.package_description || "",
        cod_amount: Number(form.value || form.cod_amount || 0),
        shipping_fee: Number(form.shipping_fee || 25000),
        notes: form.note || form.notes || null,
        priority: "normal",
      });
      toast("Tạo đơn thành công");
      setShowCreate(false);
      onRefresh();
    } catch (e) {
      toast(e.response?.data?.detail || e.message || "Lỗi tạo đơn", "error", "❌");
    } finally {
      setBusy(false);
    }
  };

  const handleStatus = async (orderId, status) => {
    try {
      await ordersApi.updateOrderStatus(orderId, status);
      toast("Cập nhật trạng thái thành công");
      setSelected(null);
      onRefresh();
    } catch (e) {
      toast(e.response?.data?.detail || e.message || "Lỗi cập nhật", "error", "❌");
    }
  };

  const handleAssign = async (orderId, shipperId) => {
    try {
      await ordersApi.assignShipper(orderId, Number(shipperId));
      toast("Phân công shipper thành công");
      setSelected(null);
      onRefresh();
    } catch (e) {
      toast(e.response?.data?.detail || e.message || "Lỗi phân công", "error", "❌");
    }
  };

  return (
    <div>
      <div style={{ display: "flex", gap: 10, marginBottom: 12, flexWrap: "wrap", alignItems: "center" }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm mã đơn, khách, địa chỉ..."
          style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)", padding: "8px 12px", borderRadius: 8, minWidth: 220 }}
        />
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>+ Tạo đơn hàng</button>
        <button className="btn btn-ghost" onClick={onRefresh}>↻ Làm mới</button>
        <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--muted)" }}>{filtered.length} đơn</span>
      </div>
      <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
        <button
          className="btn btn-ghost"
          style={{ padding: "4px 10px", fontSize: 12, background: !statusFilter ? "rgba(37,99,235,0.1)" : undefined, color: !statusFilter ? "var(--accent)" : undefined }}
          onClick={() => setStatusFilter("")}
        >Tất cả</button>
        {Object.entries(STATUS_MAP).map(([k, v]) => (
          <button
            key={k}
            className="btn btn-ghost"
            style={{ padding: "4px 10px", fontSize: 12, background: statusFilter === k ? "rgba(37,99,235,0.1)" : undefined, color: statusFilter === k ? "var(--accent)" : undefined }}
            onClick={() => setStatusFilter(k)}
          >{v.icon} {v.label}</button>
        ))}
      </div>

      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ color: "var(--muted)", textAlign: "left", background: "var(--surface2)" }}>
              <th style={{ padding: 12 }}>Mã đơn</th>
              <th style={{ padding: 12 }}>Khách</th>
              <th style={{ padding: 12 }}>Trạng thái</th>
              <th style={{ padding: 12 }}>Shipper</th>
              <th style={{ padding: 12 }}>COD</th>
              <th style={{ padding: 12 }}>Ngày tạo</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => (
              <tr key={o.id} style={{ borderTop: "1px solid var(--border)", cursor: "pointer" }} onClick={() => setSelected(o)}>
                <td style={{ padding: 12, fontFamily: "var(--mono)", fontSize: 12 }}>{o.order_code}</td>
                <td style={{ padding: 12 }}>{o.customer?.name || `#${o.customer_id}`}</td>
                <td style={{ padding: 12 }}><StatusBadge status={o.status} /></td>
                <td style={{ padding: 12 }}>{o.shipper?.user?.full_name || o.shipper?.code || "—"}</td>
                <td style={{ padding: 12 }}>{fmtMoney(o.cod_amount)}</td>
                <td style={{ padding: 12, color: "var(--muted)", fontSize: 12 }}>{new Date(o.created_at).toLocaleString("vi-VN")}</td>
              </tr>
            ))}
            {!filtered.length && (
              <tr><td colSpan={6} style={{ padding: 24, color: "var(--muted)", textAlign: "center" }}>Không có đơn hàng</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showCreate && (
        <CreateOrderModal customers={customers} onClose={() => setShowCreate(false)} onSave={handleCreate} busy={busy} />
      )}
      {selected && (
        <OrderDetailModal
          order={selected}
          shippers={shippers}
          onClose={() => setSelected(null)}
          onStatus={handleStatus}
          onAssign={handleAssign}
        />
      )}
    </div>
  );
}

function CreateOrderModal({ customers, onClose, onSave, busy }) {
  const [form, setForm] = useState({
    customer_id: customers[0]?.id || "",
    customer_name: "",
    phone: "",
    from: "Kho trung tâm, Quận 7",
    to: "",
    item: "",
    value: "",
    note: "",
  });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 24, width: "min(480px, 92vw)", maxHeight: "90vh", overflow: "auto" }}>
        <h3 style={{ marginBottom: 16 }}>Tạo đơn hàng mới</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <label style={{ fontSize: 12, color: "var(--muted)" }}>
            Khách hàng có sẵn
            <select value={form.customer_id} onChange={(e) => set("customer_id", e.target.value)} style={{ width: "100%", marginTop: 4, padding: 10, background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)", borderRadius: 8 }}>
              <option value="">— Tạo khách mới —</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
              ))}
            </select>
          </label>
          {!form.customer_id && (
            <>
              <input placeholder="Tên khách hàng mới" value={form.customer_name} onChange={(e) => set("customer_name", e.target.value)} style={inputStyle} />
              <input placeholder="SĐT" value={form.phone} onChange={(e) => set("phone", e.target.value)} style={inputStyle} />
            </>
          )}
          <input placeholder="Địa chỉ lấy hàng" value={form.from} onChange={(e) => set("from", e.target.value)} style={inputStyle} />
          <input placeholder="Địa chỉ giao hàng *" value={form.to} onChange={(e) => set("to", e.target.value)} style={inputStyle} />
          <input placeholder="Mô tả hàng" value={form.item} onChange={(e) => set("item", e.target.value)} style={inputStyle} />
          <input placeholder="COD (VND)" type="number" value={form.value} onChange={(e) => set("value", e.target.value)} style={inputStyle} />
          <input placeholder="Ghi chú" value={form.note} onChange={(e) => set("note", e.target.value)} style={inputStyle} />
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 20, justifyContent: "flex-end" }}>
          <button className="btn btn-ghost" onClick={onClose}>Hủy</button>
          <button className="btn btn-primary" disabled={busy || !form.to} onClick={() => onSave({
            customer_id: form.customer_id,
            customer_name: form.customer_name,
            phone: form.phone,
            pickup_address: form.from,
            delivery_address: form.to,
            package_description: form.item,
            cod_amount: form.value,
            notes: form.note,
          })}>{busy ? "Đang tạo..." : "Tạo đơn"}</button>
        </div>
      </div>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "10px 12px",
  background: "var(--surface2)",
  border: "1px solid var(--border)",
  color: "var(--text)",
  borderRadius: 8,
  fontSize: 13,
};

function OrderDetailModal({ order, shippers, onClose, onStatus, onAssign }) {
  const [status, setStatus] = useState(order.status);
  const [shipperId, setShipperId] = useState(order.shipper_id || "");
  const [allowed, setAllowed] = useState([]);

  useEffect(() => {
    ordersApi.fetchAllowedStatuses(order.id).then(setAllowed).catch(() => setAllowed([]));
  }, [order.id]);

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 24, width: "min(520px, 92vw)", maxHeight: "90vh", overflow: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h3 style={{ fontFamily: "var(--mono)" }}>{order.order_code}</h3>
          <StatusBadge status={order.status} />
        </div>
        <Pipeline status={order.status} />
        <div style={{ marginTop: 16, fontSize: 13, display: "grid", gap: 8 }}>
          <div><span style={{ color: "var(--muted)" }}>Khách: </span>{order.customer?.name || order.customer_id}</div>
          <div><span style={{ color: "var(--muted)" }}>Giao tới: </span>{order.delivery_address}</div>
          <div><span style={{ color: "var(--muted)" }}>Lấy hàng: </span>{order.pickup_address}</div>
          <div><span style={{ color: "var(--muted)" }}>COD: </span>{fmtMoney(order.cod_amount)}</div>
          <div><span style={{ color: "var(--muted)" }}>Shipper: </span>{order.shipper?.user?.full_name || order.shipper?.code || "Chưa phân công"}</div>
        </div>

        <div style={{ marginTop: 20, displayTop: "1px solid var(--border)", paddingTop: 16 }}>
          <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 8 }}>Phân công shipper</div>
          <div style={{ display: "flex", gap: 8 }}>
            <select value={shipperId} onChange={(e) => setShipperId(e.target.value)} style={{ flex: 1, ...inputStyle }}>
              <option value="">Chọn shipper</option>
              {shippers.map((s) => (
                <option key={s.id} value={s.id}>{s.code} — {s.user?.full_name || ""} ({s.status})</option>
              ))}
            </select>
            <button className="btn btn-primary" disabled={!shipperId} onClick={() => onAssign(order.id, shipperId)}>Gán</button>
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 8 }}>Đổi trạng thái</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {allowed.map((s) => (
              <button key={s} className="btn btn-ghost" onClick={() => onStatus(order.id, s)}>
                → {STATUS_MAP[s]?.label || s}
              </button>
            ))}
            {!allowed.length && <span style={{ color: "var(--muted)", fontSize: 12 }}>Không có chuyển trạng thái khả dụng</span>}
          </div>
        </div>

        <div style={{ marginTop: 20, textAlign: "right" }}>
          <button className="btn btn-ghost" onClick={onClose}>Đóng</button>
        </div>
      </div>
    </div>
  );
}

function TrackingPage({ orders, shippers }) {
  const active = orders.filter((o) => isInTransitGroup(o.status));
  return (
    <div>
      <div style={{ marginBottom: 16, fontWeight: 600 }}>Đơn đang vận chuyển ({active.length})</div>
      <div style={{ display: "grid", gap: 10 }}>
        {active.map((o) => (
          <div key={o.id} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontFamily: "var(--mono)", fontSize: 13 }}>{o.order_code}</div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>{o.delivery_address}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <StatusBadge status={o.status} />
              <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 6 }}>
                {o.shipper?.user?.full_name || o.shipper?.code || "Chưa có shipper"}
              </div>
            </div>
          </div>
        ))}
        {!active.length && <div style={{ color: "var(--muted)" }}>Không có đơn đang giao</div>}
      </div>
      <div style={{ marginTop: 24 }}>
        <div style={{ fontWeight: 600, marginBottom: 12 }}>Shipper</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 10 }}>
          {shippers.map((s) => (
            <div key={s.id} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 14 }}>
              <div style={{ fontWeight: 600 }}>{s.user?.full_name || s.code}</div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>{s.code} · {s.vehicle_type || "—"}</div>
              <div style={{ marginTop: 8, fontSize: 12 }}>
                Trạng thái: <strong>{s.status}</strong> · Đơn: {s.current_orders_count}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ShippersPage({ shippers, orders }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: 12 }}>
      {shippers.map((s) => {
        const myOrders = orders.filter((o) => o.shipper_id === s.id);
        return (
          <div key={s.id} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 16 }}>
            <div style={{ fontSize: 18, fontWeight: 600 }}>{s.user?.full_name || s.code}</div>
            <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>{s.code} · {s.vehicle_plate || s.vehicle_type || ""}</div>
            <div style={{ marginTop: 12, fontSize: 13 }}>
              <StatusBadge status={s.status === "available" ? "delivered" : s.status === "busy" ? "in_transit" : "cancelled"} />
              <span style={{ marginLeft: 8, color: "var(--muted)" }}>{s.status}</span>
            </div>
            <div style={{ marginTop: 10, fontSize: 12, color: "var(--muted)" }}>
              Đơn phụ trách: {myOrders.length} (đang chạy: {s.current_orders_count})
            </div>
          </div>
        );
      })}
      {!shippers.length && <div style={{ color: "var(--muted)" }}>Chưa có shipper</div>}
    </div>
  );
}


function ReportsPage({ stats, orders, shippers }) {
  const byStatus = {};
  orders.forEach((o) => { byStatus[o.status] = (byStatus[o.status] || 0) + 1; });
  const totalCod = orders.reduce((s, o) => s + Number(o.cod_amount || 0), 0);
  const totalFee = orders.reduce((s, o) => s + Number(o.shipping_fee || 0), 0);
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))", gap: 12, marginBottom: 24 }}>
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 16, boxShadow: "var(--shadow)" }}>
          <div style={{ fontSize: 12, color: "var(--muted)" }}>Tổng COD (tất cả đơn)</div>
          <div style={{ fontSize: 20, fontWeight: 700, marginTop: 6 }}>{fmtMoney(totalCod)}</div>
        </div>
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 16, boxShadow: "var(--shadow)" }}>
          <div style={{ fontSize: 12, color: "var(--muted)" }}>Tổng phí ship</div>
          <div style={{ fontSize: 20, fontWeight: 700, marginTop: 6 }}>{fmtMoney(totalFee)}</div>
        </div>
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 16, boxShadow: "var(--shadow)" }}>
          <div style={{ fontSize: 12, color: "var(--muted)" }}>COD hôm nay (đã giao)</div>
          <div style={{ fontSize: 20, fontWeight: 700, marginTop: 6 }}>{fmtMoney(stats?.total_cod_today ?? 0)}</div>
        </div>
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 16, boxShadow: "var(--shadow)" }}>
          <div style={{ fontSize: 12, color: "var(--muted)" }}>Số shipper</div>
          <div style={{ fontSize: 20, fontWeight: 700, marginTop: 6 }}>{shippers.length}</div>
        </div>
      </div>
      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 16, boxShadow: "var(--shadow)" }}>
        <div style={{ fontWeight: 600, marginBottom: 12 }}>Phân bố theo trạng thái</div>
        {Object.entries(STATUS_MAP).map(([k, v]) => {
          const n = byStatus[k] || 0;
          const pct = orders.length ? Math.round((n / orders.length) * 100) : 0;
          return (
            <div key={k} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
              <div style={{ width: 110, fontSize: 12 }}>{v.icon} {v.label}</div>
              <div style={{ flex: 1, background: "var(--surface3)", borderRadius: 6, height: 10, overflow: "hidden" }}>
                <div style={{ width: `${pct}%`, height: "100%", background: "var(--accent)", borderRadius: 6 }} />
              </div>
              <div style={{ width: 48, textAlign: "right", fontSize: 12, color: "var(--muted)" }}>{n} ({pct}%)</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function App() {
  const { user, loading: authLoading, isAuthenticated, logout } = useAuth();
  const [page, setPage] = useState("dashboard");
  const [orders, setOrders] = useState([]);
  const [shippers, setShippers] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [stats, setStats] = useState(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [toasts, setToasts] = useState([]);
  const toastRef = useRef(0);

  const toast = useCallback((msg, type = "success", icon = "✅") => {
    const id = ++toastRef.current;
    setToasts((t) => [...t, { id, msg, type, icon }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000);
  }, []);

  const loadData = useCallback(async () => {
    setDataLoading(true);
    try {
      const [ordRes, shipRes, custRes, st] = await Promise.all([
        ordersApi.fetchOrders({ page_size: 100 }),
        shippersApi.fetchShippers({ page_size: 100 }),
        customersApi.fetchCustomers({ page_size: 100 }),
        dashboardApi.fetchDashboardStats(),
      ]);
      setOrders(ordRes.items || []);
      setShippers(shipRes.items || []);
      setCustomers(custRes.items || []);
      setStats(st);
    } catch (e) {
      toast(e.response?.data?.detail || e.message || "Lỗi tải dữ liệu", "error", "❌");
    } finally {
      setDataLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    if (isAuthenticated) loadData();
  }, [isAuthenticated, loadData]);

  useEffect(() => {
    const el = document.createElement("style");
    el.textContent = extractCss(styles);
    document.head.appendChild(el);
    return () => el.remove();
  }, []);

  if (authLoading) {
    return (
      <>
        <style>{styles.includes("`") ? styles.split("`")[1] : styles}</style>
        <div className="loading-screen">Đang kiểm tra phiên đăng nhập...</div>
      </>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <style>{extractCss(styles)}</style>
        <LoginPage />
      </>
    );
  }

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "📊" },
    { id: "orders", label: "Đơn hàng", icon: "📦", badge: orders.filter((o) => o.status === "pending").length || null },
    { id: "tracking", label: "Tracking", icon: "🗺️" },
    { id: "shippers", label: "Tài xế", icon: "🛵" },
    { id: "reports", label: "Báo cáo", icon: "📈" },
  ];
  const titles = {
    dashboard: "Dashboard tổng quan",
    orders: "Quản lý đơn hàng",
    tracking: "Theo dõi giao hàng",
    shippers: "Quản lý tài xế",
    reports: "Báo cáo nhanh",
  };

  return (
    <>
      <style>{extractCss(styles)}</style>
      <div className="app">
        <div className="sidebar">
          <div className="logo">
            <div className="logo-mark">
              <div className="logo-icon">🚀</div>
              <div className="logo-text">DeliverMS</div>
            </div>
            <div className="logo-sub">Delivery Management</div>
          </div>
          <nav className="nav">
            <div className="nav-section">Menu chính</div>
            {navItems.map((item) => (
              <div key={item.id} className={`nav-item ${page === item.id ? "active" : ""}`} onClick={() => setPage(item.id)}>
                <span className="icon">{item.icon}</span>
                {item.label}
                {item.badge ? <span className="badge">{item.badge}</span> : null}
              </div>
            ))}
          </nav>
          <div className="sidebar-footer">
            <div className="user-card">
              <div className="avatar">{(user?.full_name || "A")[0]}</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{user?.full_name || "User"}</div>
                <div style={{ fontSize: 11, color: "var(--muted)" }}>{user?.role || ""}</div>
              </div>
            </div>
            <button className="btn-logout" style={{ marginTop: 8, width: "100%" }} onClick={logout}>
              Đăng xuất
            </button>
          </div>
        </div>

        <div className="main">
          <div className="topbar">
            <div className="topbar-title">{titles[page]}</div>
            <div className="search-box">
              <span style={{ color: "var(--muted)" }}>🔍</span>
              <input placeholder="Tìm kiếm..." />
            </div>
            <button className="btn btn-primary" onClick={() => setPage("orders")}>+ Tạo đơn hàng</button>
          </div>
          <div className="content">
            {page === "dashboard" && <DashboardPage stats={stats} orders={orders} loading={dataLoading} />}
            {page === "orders" && (
              <OrdersPage orders={orders} shippers={shippers} customers={customers} onRefresh={loadData} toast={toast} />
            )}
            {page === "tracking" && <TrackingPage orders={orders} shippers={shippers} />}
            {page === "shippers" && <ShippersPage shippers={shippers} orders={orders} />}
            {page === "reports" && <ReportsPage stats={stats} orders={orders} shippers={shippers} />}
          </div>
        </div>
      </div>
      <Toast toasts={toasts} />
    </>
  );
}

function extractCss(stylesVar) {
  // stylesVar is like: const styles = `...`;
  const m = String(stylesVar).match(/`([\s\S]*)`/);
  return m ? m[1] : String(stylesVar);
}
