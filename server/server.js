// importing node modules
const http = require('http');
const { WebSocketServer } = require('ws');

// create basic HTTP server
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('WebSocket server is running');
});

// passing HTTP server to WebSocket server
const wss = new WebSocketServer({ server });

// listening for new client connections
wss.on('connection', (socket) => {
  console.log('Client connected.');

  // what to do when this client sends a message
  socket.on('message', (data) => {
    console.log('Received:', data.toString());

    // send message to all *other* clients
    wss.clients.forEach((client) => {
      if (client !== socket && client.readyState === client.OPEN) {
        client.send(data.toString());
      }
    });
  });

  // when this client disconnects
  socket.on('close', () => {
    console.log('Client disconnected');
  });
});

// choose a port (match this with your HTML!)
const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
