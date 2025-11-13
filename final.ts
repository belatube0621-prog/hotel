import { io, Socket } from 'socket.io-client';

const API_BASE = (import.meta.env.VITE_API_BASE as string) || 'http://localhost:4000';
const SOCKET_PATH = (import.meta.env.VITE_SOCKET_PATH as string) || '/socket.io';

export async function getMenu() {
  const res = await fetch(`${API_BASE}/api/menu`);
  if (!res.ok) throw new Error(`Failed to fetch menu: ${res.status}`);
  return res.json();
}

export async function createOrder(payload: {
  table_code: string;
  note?: string;
  items: { menu_item_id: string; quantity: number }[];
}) {
  const res = await fetch(`${API_BASE}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Unknown' }));
    throw new Error(`Create order failed: ${res.status} ${JSON.stringify(err)}`);
  }
  return res.json();
}

// Owner auth (login -> returns token)
export async function ownerLogin(username: string, password: string) {
  const res = await fetch(`${API_BASE}/api/owner/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Login failed');
  }
  return res.json(); // { token }
}

// Create Socket.IO connection (for kitchen view)
export function createSocket(token?: string): Socket {
  const opts: any = {
    path: SOCKET_PATH,
    transports: ['websocket'],
    autoConnect: true,
  };
  // If you want to authenticate socket connections, you can pass auth in options:
  if (token) opts.auth = { token };
  return io(API_BASE, opts);
}