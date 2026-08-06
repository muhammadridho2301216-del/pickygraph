fetch('https://undangankita.rfx.web.id/api/db', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    sql: "INSERT INTO pg_selections (id, project_id, photo_id, photo_url, print_size, created_at) VALUES (?, ?, ?, ?, ?, datetime('now'))",
    args: ['pgs-test', 'test', 'test-id', 'test-url', null]
  })
}).then(r => r.json()).then(data => console.log(data)).catch(console.error);
