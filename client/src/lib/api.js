async function getJson(url, signal) {
  const res = await fetch(url, { signal });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Ошибка ${res.status}`);
  }
  return res.json();
}

export const fetchDemoStates = (signal) => getJson('/api/demo-states', signal);

export const fetchOrder = (number, state, signal) =>
  getJson(`/api/orders/${encodeURIComponent(number)}?state=${encodeURIComponent(state)}`, signal);
