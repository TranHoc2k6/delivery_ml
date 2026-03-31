import { useState, useEffect, useRef } from "react";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Sans:wght@300;400;500;600;700&display=swap');

  :root {
    --bg: #0a0c10;
    --surface: #111318;
    --surface2: #181b22;
    --surface3: #1e2230;
    --border: #252a38;
    --accent: #00e5ff;
    --accent2: #7c3aed;
    --accent3: #f59e0b;
    --green: #10b981;
    --red: #ef4444;
    --text: #e8eaf0;
    --muted: #6b7280;
    --mono: 'Space Mono', monospace;
    --sans: 'DM Sans', sans-serif;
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
    background: var(--accent);
    border-radius: 8px;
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
    background: rgba(0,229,255,0.08);
    color: var(--accent);
    border-color: rgba(0,229,255,0.15);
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
    background: var(--accent);
    color: var(--bg);
    font-weight: 600;
  }

  .btn-primary:hover { background: #00c8e0; }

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
    background: rgba(245,158,11,0.12);
    color: var(--accent3);
    border: 1px solid rgba(245,158,11,0.2);
  }

  .badge.pending .badge-dot { background: var(--accent3); animation: pulse 1.5s infinite; }

  .badge.shipping {
    background: rgba(0,229,255,0.1);
    color: var(--accent);
    border: 1px solid rgba(0,229,255,0.2);
  }

  .badge.shipping .badge-dot { background: var(--accent); animation: pulse 1s infinite; }

  .badge.delivered {
    background: rgba(16,185,129,0.1);
    color: var(--green);
    border: 1px solid rgba(16,185,129,0.2);
  }

  .badge.delivered .badge-dot { background: var(--green); }

  .badge.cancelled {
    background: rgba(239,68,68,0.08);
    color: var(--red);
    border: 1px solid rgba(239,68,68,0.15);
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
    box-shadow: 0 40px 80px rgba(0,0,0,0.5);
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
    box-shadow: 0 0 0 3px rgba(0,229,255,0.08);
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
    box-shadow: 0 4px 12px rgba(0,0,0,0.4);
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
    background: rgba(0,229,255,0.1);
    box-shadow: 0 0 16px rgba(0,229,255,0.2);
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
    box-shadow: 0 8px 32px rgba(0,0,0,0.4);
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
`;

// ─── DATA ───────────────────────────────────────────────
const SHIPPERS = [
  { id: 1, name: "Nguyễn Văn An", phone: "0901 234 567", vehicle: "🛵 Honda Wave", rating: 4.8, deliveries: 142, status: "active", lat: 30, lng: 40 },
  { id: 2, name: "Trần Minh Khoa", phone: "0912 345 678", vehicle: "🚐 Xe tải nhỏ", rating: 4.6, deliveries: 98, status: "active", lat: 55, lng: 60 },
  { id: 3, name: "Lê Thị Hoa", phone: "0923 456 789", vehicle: "🛵 Yamaha Freego", rating: 4.9, deliveries: 211, status: "active", lat: 70, lng: 25 },
  { id: 4, name: "Phạm Đức Tài", phone: "0934 567 890", vehicle: "🚴 Xe đạp điện", rating: 4.7, deliveries: 67, status: "idle", lat: 20, lng: 70 },
];

const INITIAL_ORDERS = [
  { id: "DL-0001", customer: "Trần Quốc Bảo", phone: "0909 111 222", from: "123 Nguyễn Huệ, Q1", to: "45 Lê Lợi, Q3", item: "Điện thoại Samsung S24", value: 18500000, shipper: 1, status: "shipping", created: "2024-01-15 08:30", lat: 30, lng: 40 },
  { id: "DL-0002", customer: "Lê Thị Mai", phone: "0908 222 333", from: "88 Đinh Tiên Hoàng, Bình Thạnh", to: "200 Phan Xích Long, PN", item: "Laptop Dell XPS 15", value: 32000000, shipper: 2, status: "delivered", created: "2024-01-15 07:15", lat: 55, lng: 60 },
  { id: "DL-0003", customer: "Nguyễn Minh Tuấn", phone: "0907 333 444", from: "55 Cách Mạng Tháng 8, Q10", to: "77 Ba Tháng Hai, Q11", item: "Máy lọc không khí", value: 4200000, shipper: null, status: "pending", created: "2024-01-15 09:45", lat: 70, lng: 25 },
  { id: "DL-0004", customer: "Phạm Thị Thu", phone: "0906 444 555", from: "33 Võ Văn Tần, Q3", to: "12 Trần Phú, Q5", item: "Bộ nồi inox cao cấp", value: 1850000, shipper: 3, status: "shipping", created: "2024-01-15 10:00", lat: 45, lng: 50 },
  { id: "DL-0005", customer: "Hoàng Văn Long", phone: "0905 555 666", from: "99 Nguyễn Thị Minh Khai, Q1", to: "444 Điện Biên Phủ, BT", item: "Tivi Sony 65 inch", value: 22000000, shipper: null, status: "pending", created: "2024-01-15 10:30", lat: 20, lng: 70 },
  { id: "DL-0006", customer: "Đỗ Thanh Vân", phone: "0904 666 777", from: "11 Nam Quốc Cang, Q1", to: "88 Lý Thường Kiệt, Q10", item: "Đồng hồ Casio", value: 3200000, shipper: 1, status: "pending", created: "2024-01-15 11:00", lat: 60, lng: 35 },
];

// ─── HELPERS ────────────────────────────────────────────
const fmtMoney = v => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(v);

const STATUS_MAP = {
  pending: { label: "Chờ xử lý", color: "pending", icon: "⏳" },
  shipping: { label: "Đang giao", color: "shipping", icon: "🚚" },
  delivered: { label: "Đã giao", color: "delivered", icon: "✅" },
  cancelled: { label: "Đã huỷ", color: "cancelled", icon: "❌" },
};

// ─── COMPONENTS ─────────────────────────────────────────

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
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.type}`}>
          <span>{t.icon}</span>
          <span>{t.msg}</span>
        </div>
      ))}
    </div>
  );
}

function Pipeline({ status }) {
  const steps = [
    { key: "pending", label: "Chờ xử lý", icon: "📋" },
    { key: "shipping", label: "Đang giao", icon: "🚚" },
    { key: "delivered", label: "Đã giao", icon: "🏠" },
  ];
  const idx = steps.findIndex(s => s.key === status);
  return (
    <div className="pipeline">
      {steps.map((s, i) => (
        <div key={s.key} className={`pipeline-step ${i < idx ? "done" : i === idx ? "active" : ""}`}>
          <div className="step-circle">{s.icon}</div>
          <div className="step-label">{s.label}</div>
        </div>
      ))}
    </div>
  );
}

function FakeMap({ orders, shippers }) {
  const shipping = orders.filter(o => o.status === "shipping");
  return (
    <div className="map-container">
      <div className="fake-map">
        {/* roads */}
        {[20, 40, 60, 80].map(p => <div key={p} className="map-road-h" style={{ top: `${p}%` }} />)}
        {[15, 33, 50, 67, 85].map(p => <div key={p} className="map-road-v" style={{ left: `${p}%` }} />)}

        {/* SVG routes */}
        <svg className="map-route" viewBox="0 0 100 100" preserveAspectRatio="none">
          {shipping.map((o, i) => {
            const sh = shippers.find(s => s.id === o.shipper);
            if (!sh) return null;
            return (
              <line key={i}
                x1={sh.lng} y1={sh.lat}
                x2={o.lng} y2={o.lat}
                stroke="rgba(0,229,255,0.4)" strokeWidth="0.5"
                strokeDasharray="2 2"
              />
            );
          })}
        </svg>

        {/* Shipper pins */}
        {shippers.filter(s => s.status === "active").map(sh => (
          <div key={sh.id} className="map-pin" style={{ left: `${sh.lng}%`, top: `${sh.lat}%` }}>
            <div className="pin-head" style={{ background: "var(--accent2)" }}>
              <span>🛵</span>
            </div>
            <div className="pin-label" style={{ color: "var(--accent)" }}>{sh.name.split(" ").pop()}</div>
          </div>
        ))}

        {/* Order pins */}
        {orders.filter(o => o.status !== "delivered").map(o => (
          <div key={o.id} className="map-pin" style={{ left: `${o.lng}%`, top: `${o.lat}%` }}>
            <div className="pin-head" style={{ background: o.status === "shipping" ? "var(--accent3)" : "var(--surface3)", border: "2px solid var(--border)" }}>
              <span>{o.status === "shipping" ? "📦" : "📋"}</span>
            </div>
            <div className="pin-label">{o.id}</div>
          </div>
        ))}

        <div style={{ position: "absolute", bottom: 10, left: 12, fontSize: 10, color: "var(--muted)", fontFamily: "var(--mono)" }}>
          🟣 Tài xế &nbsp; 🟡 Đang giao &nbsp; ⬛ Chờ xử lý
        </div>
        <div style={{ position: "absolute", top: 10, right: 12, fontSize: 9, color: "var(--accent)", fontFamily: "var(--mono)", background: "rgba(0,229,255,0.08)", padding: "4px 8px", borderRadius: 6, border: "1px solid rgba(0,229,255,0.15)" }}>
          LIVE TRACKING
        </div>
      </div>
    </div>
  );
}

// ─── MODAL: Tạo đơn ─────────────────────────────────────
function CreateOrderModal({ onClose, onSave, shippers }) {
  const [form, setForm] = useState({
    customer: "", phone: "", from: "", to: "",
    item: "", value: "", shipper: "", note: ""
  });

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = () => {
    if (!form.customer || !form.from || !form.to || !form.item) return alert("Vui lòng điền đầy đủ thông tin!");
    onSave({
      ...form,
      value: parseFloat(form.value) || 0,
      shipper: form.shipper ? parseInt(form.shipper) : null,
      status: form.shipper ? "shipping" : "pending",
    });
    onClose();
  };

  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span style={{ fontSize: 20 }}>📦</span>
          <h3>Tạo đơn hàng mới</h3>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: "4px 8px" }}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-row">
            <div className="form-group">
              <label>Khách hàng</label>
              <input placeholder="Họ và tên" value={form.customer} onChange={e => set("customer", e.target.value)} />
            </div>
            <div className="form-group">
              <label>Số điện thoại</label>
              <input placeholder="09xx xxx xxx" value={form.phone} onChange={e => set("phone", e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label>📍 Địa chỉ lấy hàng</label>
            <input placeholder="Số nhà, đường, quận..." value={form.from} onChange={e => set("from", e.target.value)} />
          </div>
          <div className="form-group">
            <label>🏁 Địa chỉ giao hàng</label>
            <input placeholder="Số nhà, đường, quận..." value={form.to} onChange={e => set("to", e.target.value)} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Tên hàng hoá</label>
              <input placeholder="VD: Điện thoại iPhone 15" value={form.item} onChange={e => set("item", e.target.value)} />
            </div>
            <div className="form-group">
              <label>Giá trị (VNĐ)</label>
              <input type="number" placeholder="0" value={form.value} onChange={e => set("value", e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label>Gán tài xế (tuỳ chọn)</label>
            <select value={form.shipper} onChange={e => set("shipper", e.target.value)}>
              <option value="">— Chưa gán tài xế —</option>
              {shippers.map(s => <option key={s.id} value={s.id}>{s.name} — {s.vehicle}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Ghi chú</label>
            <textarea placeholder="Ghi chú thêm cho tài xế..." value={form.note} onChange={e => set("note", e.target.value)} />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Huỷ</button>
          <button className="btn btn-primary" onClick={handleSave}>✅ Tạo đơn hàng</button>
        </div>
      </div>
    </div>
  );
}

// ─── MODAL: Chi tiết đơn ─────────────────────────────────
function OrderDetailModal({ order, shippers, onClose, onUpdate }) {
  const [status, setStatus] = useState(order.status);
  const [shipperId, setShipperId] = useState(order.shipper || "");
  const shipper = shippers.find(s => s.id === order.shipper);

  const handleUpdate = () => {
    onUpdate(order.id, { status, shipper: shipperId ? parseInt(shipperId) : null });
    onClose();
  };

  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span style={{ fontSize: 20 }}>🔍</span>
          <h3>Chi tiết đơn hàng</h3>
          <span className="order-id">{order.id}</span>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: "4px 8px" }}>✕</button>
        </div>
        <div className="modal-body">
          <Pipeline status={status} />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 16 }}>
            {[
              ["👤 Khách hàng", order.customer],
              ["📞 SĐT", order.phone],
              ["📦 Hàng hoá", order.item],
              ["💰 Giá trị", fmtMoney(order.value)],
            ].map(([l, v]) => (
              <div key={l} style={{ background: "var(--surface2)", borderRadius: 8, padding: "12px 14px", border: "1px solid var(--border)" }}>
                <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 4 }}>{l}</div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{v}</div>
              </div>
            ))}
          </div>

          {[["📍 Lấy hàng", order.from], ["🏁 Giao đến", order.to]].map(([l, v]) => (
            <div key={l} style={{ background: "var(--surface2)", borderRadius: 8, padding: "12px 14px", border: "1px solid var(--border)", marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 4 }}>{l}</div>
              <div style={{ fontSize: 13 }}>{v}</div>
            </div>
          ))}

          <div className="form-row" style={{ marginTop: 16 }}>
            <div className="form-group">
              <label>Cập nhật trạng thái</label>
              <select value={status} onChange={e => setStatus(e.target.value)}>
                <option value="pending">⏳ Chờ xử lý</option>
                <option value="shipping">🚚 Đang giao</option>
                <option value="delivered">✅ Đã giao</option>
                <option value="cancelled">❌ Đã huỷ</option>
              </select>
            </div>
            <div className="form-group">
              <label>Gán tài xế</label>
              <select value={shipperId} onChange={e => setShipperId(e.target.value)}>
                <option value="">— Chưa gán —</option>
                {shippers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Đóng</button>
          <button className="btn btn-primary" onClick={handleUpdate}>💾 Lưu thay đổi</button>
        </div>
      </div>
    </div>
  );
}

// ─── PAGE: Dashboard ─────────────────────────────────────
function DashboardPage({ orders }) {
  const stats = {
    total: orders.length,
    shipping: orders.filter(o => o.status === "shipping").length,
    delivered: orders.filter(o => o.status === "delivered").length,
    pending: orders.filter(o => o.status === "pending").length,
    revenue: orders.filter(o => o.status === "delivered").reduce((s, o) => s + o.value, 0),
  };

  return (
    <>
      <div className="stats-grid">
        {[
          { label: "Tổng đơn hàng", value: stats.total, sub: "Tất cả trạng thái", icon: "📦", color: "cyan" },
          { label: "Đang giao", value: stats.shipping, sub: "Đang trên đường", icon: "🚚", color: "purple" },
          { label: "Chờ xử lý", value: stats.pending, sub: "Cần gán tài xế", icon: "⏳", color: "amber" },
          { label: "Doanh thu", value: fmtMoney(stats.revenue), sub: "Từ đơn đã giao", icon: "💰", color: "green" },
        ].map(c => (
          <div key={c.label} className={`stat-card ${c.color}`}>
            <div className="stat-label">{c.label}</div>
            <div className="stat-value" style={{ fontSize: c.label === "Doanh thu" ? 18 : 28 }}>{c.value}</div>
            <div className="stat-sub">{c.sub}</div>
            <div className="stat-icon">{c.icon}</div>
          </div>
        ))}
      </div>

      <div style={{ color: "var(--muted)", fontSize: 13, marginBottom: 8 }}>
        Hệ thống đang hoạt động bình thường — {new Date().toLocaleString("vi-VN")}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
        {[
          { label: "Tỷ lệ giao thành công", value: stats.total ? Math.round(stats.delivered / stats.total * 100) : 0, suffix: "%", color: "var(--green)" },
          { label: "Trung bình/tài xế", value: 4, suffix: " đơn", color: "var(--accent)" },
          { label: "Thời gian giao TB", value: "45", suffix: " phút", color: "var(--accent2)" },
        ].map(m => (
          <div key={m.label} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "16px 20px" }}>
            <div style={{ fontSize: 11, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>{m.label}</div>
            <div style={{ fontFamily: "var(--mono)", fontSize: 24, color: m.color }}>
              {m.value}<span style={{ fontSize: 14, color: "var(--muted)" }}>{m.suffix}</span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

// ─── PAGE: Orders ─────────────────────────────────────────
function OrdersPage({ orders, shippers, onAdd, onUpdate }) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [detail, setDetail] = useState(null);

  const filtered = orders.filter(o => {
    const matchFilter = filter === "all" || o.status === filter;
    const matchSearch = !search || o.customer.toLowerCase().includes(search.toLowerCase())
      || o.id.toLowerCase().includes(search.toLowerCase())
      || o.item.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const shipper = id => shippers.find(s => s.id === id);

  return (
    <>
      {showCreate && <CreateOrderModal shippers={shippers} onClose={() => setShowCreate(false)} onSave={onAdd} />}
      {detail && <OrderDetailModal order={detail} shippers={shippers} onClose={() => setDetail(null)} onUpdate={onUpdate} />}

      <div className="table-card">
        <div className="table-header">
          <span className="table-title">Danh sách đơn hàng</span>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <div className="search-box" style={{ width: 200 }}>
              <span>🔍</span>
              <input placeholder="Tìm đơn hàng..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="filter-tabs">
              {["all", "pending", "shipping", "delivered"].map(f => (
                <div key={f} className={`filter-tab ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>
                  {f === "all" ? "Tất cả" : STATUS_MAP[f]?.label}
                </div>
              ))}
            </div>
            <button className="btn btn-primary" onClick={() => setShowCreate(true)}>+ Tạo đơn</button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">📭</div>
            Không có đơn hàng nào
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>Hàng hoá</th>
                <th>Tài xế</th>
                <th>Giá trị</th>
                <th>Trạng thái</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(o => {
                const sh = shipper(o.shipper);
                return (
                  <tr key={o.id}>
                    <td><span className="order-id">{o.id}</span></td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{o.customer}</div>
                      <div style={{ fontSize: 11, color: "var(--muted)" }}>{o.phone}</div>
                    </td>
                    <td>
                      <div>{o.item}</div>
                      <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>
                        📍 {o.from.slice(0, 25)}...
                      </div>
                    </td>
                    <td>
                      {sh ? (
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div className="avatar" style={{ width: 28, height: 28, fontSize: 11 }}>
                            {sh.name[0]}
                          </div>
                          <span style={{ fontSize: 12 }}>{sh.name}</span>
                        </div>
                      ) : (
                        <span style={{ color: "var(--muted)", fontSize: 12 }}>Chưa gán</span>
                      )}
                    </td>
                    <td style={{ fontFamily: "var(--mono)", fontSize: 12, color: "var(--accent3)" }}>
                      {fmtMoney(o.value)}
                    </td>
                    <td><StatusBadge status={o.status} /></td>
                    <td>
                      <button className="action-btn" onClick={() => setDetail(o)}>📋 Chi tiết</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

// ─── PAGE: Tracking Map ───────────────────────────────────
function TrackingPage({ orders, shippers }) {
  const [selected, setSelected] = useState(null);
  const activeShipping = orders.filter(o => o.status === "shipping");

  return (
    <div className="two-col">
      <div className="map-card">
        <div className="map-header">
          <div className="live-dot" />
          Live Tracking Map
          <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--muted)" }}>
            {activeShipping.length} đơn đang giao
          </span>
        </div>
        <FakeMap orders={orders} shippers={shippers} />
        <div style={{ padding: "14px 20px", borderTop: "1px solid var(--border)", display: "flex", gap: 20 }}>
          {shippers.filter(s => s.status === "active").map(sh => (
            <div key={sh.id} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div className="avatar" style={{ width: 24, height: 24, fontSize: 10 }}>{sh.name[0]}</div>
              <span style={{ fontSize: 12 }}>{sh.name.split(" ").slice(-1)[0]}</span>
              <span style={{ fontSize: 10, color: "var(--green)" }}>● Online</span>
            </div>
          ))}
        </div>
      </div>

      <div className="map-card" style={{ overflow: "auto" }}>
        <div className="map-header">📦 Đơn đang giao</div>
        <div className="shipper-list">
          {activeShipping.length === 0 ? (
            <div className="empty">
              <div className="empty-icon">🚚</div>
              Không có đơn đang giao
            </div>
          ) : activeShipping.map(o => {
            const sh = shippers.find(s => s.id === o.shipper);
            return (
              <div key={o.id} className="shipper-card" onClick={() => setSelected(o.id === selected ? null : o.id)}>
                <div className="shipper-top">
                  <span className="order-id">{o.id}</span>
                  <StatusBadge status={o.status} />
                </div>
                <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 6 }}>{o.customer}</div>
                <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 4 }}>📦 {o.item}</div>
                {sh && (
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8, paddingTop: 8, borderTop: "1px solid var(--border)" }}>
                    <div className="avatar" style={{ width: 24, height: 24, fontSize: 10 }}>{sh.name[0]}</div>
                    <span style={{ fontSize: 12, color: "var(--accent)" }}>{sh.name}</span>
                    <span style={{ fontSize: 11, color: "var(--muted)", marginLeft: "auto" }}>{sh.vehicle}</span>
                  </div>
                )}
                {selected === o.id && (
                  <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid var(--border)" }}>
                    <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 4 }}>📍 Từ: {o.from}</div>
                    <div style={{ fontSize: 11, color: "var(--muted)" }}>🏁 Đến: {o.to}</div>
                    <div style={{ fontSize: 12, color: "var(--accent3)", fontFamily: "var(--mono)", marginTop: 6 }}>
                      {fmtMoney(o.value)}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── PAGE: Shippers ───────────────────────────────────────
function ShippersPage({ shippers, orders }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px,1fr))", gap: 16 }}>
      {shippers.map(sh => {
        const myOrders = orders.filter(o => o.shipper === sh.id);
        const delivering = myOrders.filter(o => o.status === "shipping").length;
        return (
          <div key={sh.id} style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: 14,
            padding: "20px",
            borderTop: `3px solid ${sh.status === "active" ? "var(--green)" : "var(--border)"}`,
            transition: "all 0.2s",
            cursor: "default",
          }}
            onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
            onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
              <div className="avatar" style={{ width: 48, height: 48, fontSize: 18 }}>{sh.name[0]}</div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{sh.name}</div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>{sh.phone}</div>
              </div>
              <div style={{ marginLeft: "auto" }}>
                <span style={{
                  fontSize: 10, padding: "3px 8px", borderRadius: 20, fontWeight: 600,
                  background: sh.status === "active" ? "rgba(16,185,129,0.1)" : "rgba(107,114,128,0.1)",
                  color: sh.status === "active" ? "var(--green)" : "var(--muted)",
                  border: `1px solid ${sh.status === "active" ? "rgba(16,185,129,0.2)" : "var(--border)"}`,
                }}>
                  {sh.status === "active" ? "● Online" : "○ Rảnh"}
                </span>
              </div>
            </div>

            <div style={{ marginBottom: 12, fontSize: 14, color: "var(--muted)" }}>{sh.vehicle}</div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 16 }}>
              {[
                { label: "Đã giao", value: sh.deliveries, color: "var(--green)" },
                { label: "Đang giao", value: delivering, color: "var(--accent)" },
                { label: "Rating", value: `${sh.rating}⭐`, color: "var(--accent3)" },
              ].map(m => (
                <div key={m.label} style={{ textAlign: "center", background: "var(--surface2)", borderRadius: 8, padding: "10px 8px", border: "1px solid var(--border)" }}>
                  <div style={{ fontFamily: "var(--mono)", fontSize: 16, color: m.color, fontWeight: 700 }}>{m.value}</div>
                  <div style={{ fontSize: 10, color: "var(--muted)", marginTop: 2 }}>{m.label}</div>
                </div>
              ))}
            </div>

            <div style={{ borderTop: "1px solid var(--border)", paddingTop: 12 }}>
              <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 6 }}>Đơn đang xử lý:</div>
              {myOrders.filter(o => o.status === "shipping").length === 0 ? (
                <div style={{ fontSize: 12, color: "var(--muted)", fontStyle: "italic" }}>Không có đơn</div>
              ) : myOrders.filter(o => o.status === "shipping").slice(0, 2).map(o => (
                <div key={o.id} style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 4 }}>
                  <span className="order-id" style={{ fontSize: 11 }}>{o.id}</span>
                  <span style={{ fontSize: 11, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{o.item}</span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── ROOT ─────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("dashboard");
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [shippers] = useState(SHIPPERS);
  const [toasts, setToasts] = useState([]);
  const toastRef = useRef(0);

  const toast = (msg, type = "success", icon = "✅") => {
    const id = ++toastRef.current;
    setToasts(p => [...p, { id, msg, type, icon }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3000);
  };

  const addOrder = (data) => {
    const id = `DL-${String(orders.length + 1).padStart(4, "0")}`;
    const newOrder = {
      ...data, id,
      created: new Date().toLocaleString("vi-VN"),
      lat: Math.random() * 70 + 10,
      lng: Math.random() * 70 + 10,
    };
    setOrders(p => [newOrder, ...p]);
    toast(`Đơn hàng ${id} đã được tạo!`, "success");
  };

  const updateOrder = (id, changes) => {
    setOrders(p => p.map(o => o.id === id ? { ...o, ...changes } : o));
    toast(`Đơn ${id} đã được cập nhật`, "info", "ℹ️");
  };

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "📊" },
    { id: "orders", label: "Đơn hàng", icon: "📦", badge: orders.filter(o => o.status === "pending").length || null },
    { id: "tracking", label: "Tracking Map", icon: "🗺️" },
    { id: "shippers", label: "Tài xế", icon: "🛵" },
  ];

  const titles = { dashboard: "Dashboard tổng quan", orders: "Quản lý đơn hàng", tracking: "Theo dõi giao hàng", shippers: "Quản lý tài xế" };

  return (
    <>
      <style>{styles}</style>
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
            {navItems.map(item => (
              <div key={item.id} className={`nav-item ${page === item.id ? "active" : ""}`} onClick={() => setPage(item.id)}>
                <span className="icon">{item.icon}</span>
                {item.label}
                {item.badge ? <span className="badge">{item.badge}</span> : null}
              </div>
            ))}

            <div className="nav-section" style={{ marginTop: 20 }}>Hệ thống</div>
            {[{ id: "settings", label: "Cài đặt", icon: "⚙️" }, { id: "reports", label: "Báo cáo", icon: "📈" }].map(item => (
              <div key={item.id} className="nav-item">
                <span className="icon">{item.icon}</span>
                {item.label}
              </div>
            ))}
          </nav>

          <div className="sidebar-footer">
            <div className="user-card">
              <div className="avatar">A</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>Admin</div>
                <div style={{ fontSize: 11, color: "var(--muted)" }}>Quản lý hệ thống</div>
              </div>
            </div>
          </div>
        </div>

        <div className="main">
          <div className="topbar">
            <div className="topbar-title">{titles[page]}</div>
            <div className="search-box">
              <span style={{ color: "var(--muted)" }}>🔍</span>
              <input placeholder="Tìm kiếm toàn hệ thống..." />
            </div>
            <button className="btn btn-ghost">🔔</button>
            <button className="btn btn-primary" onClick={() => setPage("orders")}>+ Tạo đơn hàng</button>
          </div>

          <div className="content">
            {page === "dashboard" && <DashboardPage orders={orders} />}
            {page === "orders" && <OrdersPage orders={orders} shippers={shippers} onAdd={addOrder} onUpdate={updateOrder} />}
            {page === "tracking" && <TrackingPage orders={orders} shippers={shippers} />}
            {page === "shippers" && <ShippersPage shippers={shippers} orders={orders} />}
          </div>
        </div>
      </div>

      <Toast toasts={toasts} />
    </>
  );
}
