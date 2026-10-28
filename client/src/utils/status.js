export const STATUS_MAP = {
  pending: { label: "Chờ xử lý", color: "pending", icon: "⏳" },
  confirmed: { label: "Đã xác nhận", color: "pending", icon: "📋" },
  assigned: { label: "Đã phân công", color: "shipping", icon: "🛵" },
  picked_up: { label: "Đã lấy hàng", color: "shipping", icon: "📦" },
  in_transit: { label: "Đang giao", color: "shipping", icon: "🚚" },
  delivered: { label: "Đã giao", color: "delivered", icon: "✅" },
  failed: { label: "Thất bại", color: "cancelled", icon: "⚠️" },
  cancelled: { label: "Đã huỷ", color: "cancelled", icon: "❌" },
};

export const PIPELINE_STEPS = [
  { key: "pending", label: "Chờ xử lý", icon: "📋" },
  { key: "confirmed", label: "Xác nhận", icon: "✔️" },
  { key: "assigned", label: "Phân công", icon: "🛵" },
  { key: "picked_up", label: "Lấy hàng", icon: "📦" },
  { key: "in_transit", label: "Đang giao", icon: "🚚" },
  { key: "delivered", label: "Đã giao", icon: "🏠" },
];

export function isInTransitGroup(status) {
  return ["assigned", "picked_up", "in_transit"].includes(status);
}