// app.js

const express = require('express');
const path = require('path');
const EventEmitter = require('events');

// create app and event emitter
const app = express();
const chatEmitter = new EventEmitter();

const port = process.env.PORT || 3000;

// serve static files from public folder
app.use(express.static(__dirname + '/public'));

// ====== ROUTE HANDLERS ======

// Serve chat.html on root route
function chatApp(req, res) {
  res.sendFile(path.join(__dirname, '/chat.html'));
}

// Respond with plain text
function respondText(req, res) {
  res.setHeader('Content-Type', 'text/plain');
  res.end('hi');
}

// Respond with JSON
function respondJson(req, res) {
  res.json({
    text: 'hi',
    numbers: [1, 2, 3],
  });
}

// Respond with echo transformations
function respondEcho(req, res) {
  const { input = '' } = req.query;
  res.json({
    normal: input,
    uppercase: input.toUpperCase(),
    charCount: input.length,
    backwards: input.split('').reverse().join(''),
  });
}

// Handle chat messages
function respondChat(req, res) {
  const { message } = req.query;
  if (message) {
    chatEmitter.emit('message', message);
    console.log("Received message:", message);
  }
  res.end();
}

// Handle Server-Sent Events (SSE)
function respondSSE(req, res) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Connection': 'keep-alive',
  });

  const onMessage = message => res.write(`data: ${message}\n\n`);
  chatEmitter.on('message', onMessage);

  res.on('close', () => {
    chatEmitter.off('message', onMessage);
  });
}

// ====== ROUTES ======

app.get('/', chatApp);
app.get('/text', respondText);
app.get('/json', respondJson);
app.get('/echo', respondEcho);
app.get('/chat', respondChat);
app.get('/sse', respondSSE);

// ====== START SERVER ======

app.listen(port, () => {
  console.log(`Listening on port ${port}`);
});
