const express = require('express');
const url = require('url');
const app = express();
const port = 3000;

app.get('/', (req, res) => {
  const queryObject = url.parse(req.url, true).query;
  if (queryObject.code) {
    res.send(`
      <h1>Authorization Code Received!</h1>
      <p>Copy this code and paste it into your terminal:</p>
      <h2 style="background: #f0f0f0; padding: 10px; font-family: monospace;">${queryObject.code}</h2>
      <p>You can close this window and return to the terminal.</p>
    `);
    console.log('\n=== AUTHORIZATION CODE ===');
    console.log(queryObject.code);
    console.log('========================\n');
  } else if (queryObject.error) {
    res.send(`<h1>Error: ${queryObject.error}</h1><p>${queryObject.error_description}</p>`);
  } else {
    res.send('<h1>Waiting for authorization...</h1>');
  }
});

app.listen(port, () => {
  console.log(`OAuth callback server running at http://localhost:${port}`);
  console.log('Ready to handle OAuth redirects...');
});
