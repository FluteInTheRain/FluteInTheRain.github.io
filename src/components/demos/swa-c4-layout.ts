// Where each box and arrow of the Silicon Sandwiches model is drawn at each zoom level in the zoom demo
// (arch-diagramming-c4), plus the Vietnamese words for the model's labels. Plain TypeScript, so node:test can
// check that every element and every rolled-up arrow of swa-c4-model.ts has a place and a translation.
import type { ElementKind, ZoomLevel } from './swa-c4-model';

export type BoxKind = 'person' | 'ours' | 'comp' | 'db' | 'ext' | 'focus';
export interface BoxGeom {
  x: number; y: number; w: number; h: number; kind: BoxKind;
  nameEn: string; nameVi: string; typeEn?: string; typeVi?: string; descEn?: string; descVi?: string;
}
export interface EdgeGeom { pts: [number, number][]; lx: number; ly: number; la: 'start' | 'middle' | 'end'; max: number }
export interface LevelLayout {
  /** viewBox height of the drawing (the key sits under it) */
  h: number;
  title: { en: string; vi: string };
  boundary?: { x: number; y: number; w: number; h: number; labelEn: string; labelVi: string; lx: number; ly: number; la: 'start' | 'end' };
  boxes: Record<string, BoxGeom>;
  edges: Record<string, EdgeGeom>;
}

const person = (id: 'customer' | 'staff' | 'promo', y: number, w: number, narrow: boolean): BoxGeom => {
  const names = {
    customer: { en: 'Customer', vi: 'Khách hàng' },
    staff: narrow ? { en: 'Shop staff', vi: 'Nhân viên|cửa hàng' } : { en: 'Shop staff', vi: 'Nhân viên cửa hàng' },
    promo: narrow ? { en: 'Promo|manager', vi: 'Quản lý|khuyến mãi' } : { en: 'Promo manager', vi: 'Quản lý khuyến mãi' },
  }[id];
  return { x: narrow ? 20 : 20, y, w, h: 66, kind: 'person', nameEn: names.en, nameVi: names.vi, typeEn: 'Person', typeVi: 'Người' };
};
const ext = (id: 'pay' | 'map' | 'text', x: number, y: number, w: number): BoxGeom => {
  const n = {
    pay: { en: 'Payment|provider', vi: 'Cổng|thanh toán' },
    map: { en: 'Map|service', vi: 'Dịch vụ|bản đồ' },
    text: { en: 'Text|service', vi: 'Dịch vụ|nhắn tin' },
  }[id];
  return { x, y, w, h: 66, kind: 'ext', nameEn: n.en, nameVi: n.vi, typeEn: 'External', typeVi: 'Bên ngoài' };
};

export const LAYOUT: Record<ZoomLevel, LevelLayout> = {
  context: {
    h: 372,
    title: { en: 'System context diagram: Silicon Sandwiches ordering site', vi: 'Sơ đồ ngữ cảnh: trang đặt hàng Silicon Sandwiches' },
    boxes: {
      customer: { ...person('customer', 86, 160, false), descEn: 'Orders lunch', descVi: 'Đặt bữa trưa' },
      'shop-staff': { ...person('staff', 186, 160, false), descEn: 'Cooks and drivers', descVi: 'Đầu bếp, tài xế' },
      'promo-manager': { ...person('promo', 286, 160, false), descEn: 'At head office', descVi: 'Ở trụ sở chính' },
      'ordering-site': { x: 370, y: 80, w: 190, h: 280, kind: 'focus', nameEn: 'Ordering site', nameVi: 'Trang đặt hàng', typeEn: 'Software system', typeVi: 'Hệ thống phần mềm', descEn: 'Takes and tracks orders', descVi: 'Nhận và theo dõi đơn' },
      'payment-provider': { ...ext('pay', 720, 97, 140), typeEn: 'External system', typeVi: 'Hệ thống ngoài' },
      'map-service': { ...ext('map', 720, 187, 140), typeEn: 'External system', typeVi: 'Hệ thống ngoài' },
      'text-service': { ...ext('text', 720, 277, 140), typeEn: 'External system', typeVi: 'Hệ thống ngoài' },
    },
    edges: {
      'customer>ordering-site': { pts: [[180, 119], [370, 119]], lx: 275, ly: 111, la: 'middle', max: 30 },
      'shop-staff>ordering-site': { pts: [[180, 219], [370, 219]], lx: 275, ly: 211, la: 'middle', max: 30 },
      'promo-manager>ordering-site': { pts: [[180, 319], [370, 319]], lx: 275, ly: 311, la: 'middle', max: 30 },
      'ordering-site>payment-provider': { pts: [[560, 130], [720, 130]], lx: 640, ly: 122, la: 'middle', max: 22 },
      'ordering-site>map-service': { pts: [[560, 220], [720, 220]], lx: 640, ly: 197, la: 'middle', max: 22 },
      'ordering-site>text-service': { pts: [[560, 310], [720, 310]], lx: 640, ly: 302, la: 'middle', max: 22 },
    },
  },
  container: {
    h: 500,
    title: { en: 'Container diagram: Silicon Sandwiches ordering site', vi: 'Sơ đồ container: trang đặt hàng Silicon Sandwiches' },
    boundary: { x: 250, y: 84, w: 400, h: 402, labelEn: 'Ordering site [Software system]', labelVi: 'Trang đặt hàng [Hệ thống phần mềm]', lx: 262, ly: 106, la: 'start' },
    boxes: {
      customer: person('customer', 117, 120, true),
      'shop-staff': person('staff', 207, 120, true),
      'promo-manager': person('promo', 297, 120, true),
      'web-app': { x: 270, y: 130, w: 120, h: 230, kind: 'ours', nameEn: 'Web app', nameVi: 'Web app', typeEn: 'Container: React', typeVi: 'Container: React', descEn: 'Runs in the browser', descVi: 'Trong trình duyệt' },
      'order-api': { x: 500, y: 130, w: 140, h: 230, kind: 'ours', nameEn: 'Order API', nameVi: 'Order API', typeEn: 'Container: Node.js', typeVi: 'Container: Node.js', descEn: 'Modular monolith', descVi: 'Monolith dạng module' },
      database: { x: 500, y: 404, w: 140, h: 64, kind: 'db', nameEn: 'Database', nameVi: 'Database', typeEn: 'Container: PostgreSQL', typeVi: 'Container: PostgreSQL' },
      'payment-provider': ext('pay', 762, 132, 108),
      'map-service': ext('map', 762, 212, 108),
      'text-service': ext('text', 762, 292, 108),
    },
    edges: {
      'customer>web-app': { pts: [[140, 150], [270, 150]], lx: 146, ly: 119, la: 'start', max: 15 },
      'shop-staff>web-app': { pts: [[140, 240], [270, 240]], lx: 146, ly: 209, la: 'start', max: 15 },
      'promo-manager>web-app': { pts: [[140, 330], [270, 330]], lx: 146, ly: 314, la: 'start', max: 15 },
      'web-app>order-api': { pts: [[390, 245], [500, 245]], lx: 445, ly: 215, la: 'middle', max: 16 },
      'order-api>database': { pts: [[570, 360], [570, 404]], lx: 560, ly: 374, la: 'end', max: 22 },
      'order-api>payment-provider': { pts: [[640, 165], [762, 165]], lx: 708, ly: 142, la: 'middle', max: 16 },
      'order-api>map-service': { pts: [[640, 245], [762, 245]], lx: 708, ly: 207, la: 'middle', max: 16 },
      'order-api>text-service': { pts: [[640, 325], [762, 325]], lx: 708, ly: 302, la: 'middle', max: 16 },
    },
  },
  component: {
    h: 636,
    title: { en: 'Component diagram: Order API', vi: 'Sơ đồ component: Order API' },
    boundary: { x: 190, y: 170, w: 460, h: 350, labelEn: 'Order API [Container: Node.js]', labelVi: 'Order API [Container: Node.js]', lx: 640, ly: 192, la: 'end' },
    boxes: {
      'web-app': { x: 215, y: 62, w: 120, h: 56, kind: 'ours', nameEn: 'Web app', nameVi: 'Web app', typeEn: 'Container: React', typeVi: 'Container: React' },
      'place-order': { x: 215, y: 225, w: 120, h: 130, kind: 'comp', nameEn: 'place-order', nameVi: 'place-order', typeEn: 'Component', typeVi: 'Component', descEn: 'Takes the order', descVi: 'Nhận đơn' },
      payment: { x: 505, y: 215, w: 120, h: 60, kind: 'comp', nameEn: 'payment', nameVi: 'payment', typeEn: 'Component', typeVi: 'Component' },
      kitchen: { x: 505, y: 315, w: 120, h: 60, kind: 'comp', nameEn: 'kitchen', nameVi: 'kitchen', typeEn: 'Component', typeVi: 'Component' },
      delivery: { x: 505, y: 425, w: 120, h: 60, kind: 'comp', nameEn: 'delivery', nameVi: 'delivery', typeEn: 'Component', typeVi: 'Component' },
      menu: { x: 215, y: 430, w: 120, h: 60, kind: 'comp', nameEn: 'menu', nameVi: 'menu', typeEn: 'Component', typeVi: 'Component' },
      database: { x: 205, y: 560, w: 140, h: 64, kind: 'db', nameEn: 'Database', nameVi: 'Database', typeEn: 'Container: PostgreSQL', typeVi: 'Container: PostgreSQL' },
      'payment-provider': ext('pay', 766, 212, 104),
      'text-service': ext('text', 766, 312, 104),
      'map-service': ext('map', 766, 422, 104),
    },
    edges: {
      'web-app>place-order': { pts: [[275, 118], [275, 225]], lx: 265, ly: 142, la: 'end', max: 20 },
      'place-order>payment': { pts: [[335, 245], [505, 245]], lx: 420, ly: 237, la: 'middle', max: 22 },
      'place-order>kitchen': { pts: [[335, 345], [505, 345]], lx: 420, ly: 337, la: 'middle', max: 22 },
      'place-order>menu': { pts: [[275, 355], [275, 430]], lx: 285, ly: 397, la: 'start', max: 18 },
      'kitchen>delivery': { pts: [[565, 375], [565, 425]], lx: 555, ly: 396, la: 'end', max: 14 },
      'payment>payment-provider': { pts: [[625, 245], [766, 245]], lx: 709, ly: 222, la: 'middle', max: 16 },
      'kitchen>text-service': { pts: [[625, 345], [766, 345]], lx: 709, ly: 322, la: 'middle', max: 16 },
      'delivery>map-service': { pts: [[625, 455], [766, 455]], lx: 709, ly: 417, la: 'middle', max: 16 },
      'menu>database': { pts: [[275, 490], [275, 560]], lx: 285, ly: 545, la: 'start', max: 22 },
      'place-order>database': { pts: [[215, 300], [200, 300], [200, 540], [230, 540], [230, 564]], lx: 186, ly: 560, la: 'end', max: 14 },
    },
  },
};

/** The protocol or query language drawn after a label on arrows between containers and outside systems. */
export const EDGE_TECH: Record<string, string> = {
  'web-app>order-api': 'JSON/HTTPS',
  'web-app>place-order': 'JSON/HTTPS',
  'order-api>payment-provider': 'HTTPS',
  'order-api>map-service': 'HTTPS',
  'order-api>text-service': 'HTTPS',
  'order-api>database': 'SQL',
  'payment>payment-provider': 'HTTPS',
  'delivery>map-service': 'HTTPS',
  'kitchen>text-service': 'HTTPS',
  'place-order>database': 'SQL',
  'menu>database': 'SQL',
};

/** Vietnamese for every label the model can produce at any level. */
export const LABEL_VI: Record<string, string> = {
  'Orders sandwiches': 'Đặt sandwich',
  'Sees tickets and jobs': 'Xem phiếu món và chuyến giao',
  'Sets promotions': 'Đặt khuyến mãi',
  'Sends orders': 'Gửi đơn hàng',
  'Asks to charge': 'Nhờ trừ tiền',
  'Sends the ticket': 'Gửi phiếu món',
  'Asks for prices': 'Hỏi giá',
  'Hands over a ready order': 'Giao đơn đã xong',
  'Charges the card': 'Trừ tiền thẻ',
  'Asks for route and time': 'Hỏi đường đi và thời gian',
  'Sends a ready text': 'Gửi tin nhắn báo xong',
  'Reads and writes data': 'Đọc và ghi dữ liệu',
  'Saves the order': 'Lưu đơn hàng',
  'Reads the menu': 'Đọc thực đơn',
};

export const LEVEL_NAME: Record<ZoomLevel, { en: string; vi: string }> = {
  context: { en: 'Context', vi: 'Ngữ cảnh' },
  container: { en: 'Containers', vi: 'Container' },
  component: { en: 'Components', vi: 'Component' },
};

export const BREADCRUMB_VI = ['Silicon Sandwiches', 'Trang đặt hàng', 'Order API'];

export type { ElementKind };
