export async function generateImage(prompt, style) {
  const res = await fetch('/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, style })
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}
