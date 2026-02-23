const http = require('http');
const server = http.createServer();
const io = require('socket.io')(server, { cors: { origin: '*' } });

io.on('connection', (socket) => {
  console.log('Client connected', socket.id);

  // User joins their own private room for receiving PMs
  socket.on('join-private', (userId) => {
    socket.join(userId);
    console.log(`${userId} joined their private room`);
  });

  // User joins a group room
  socket.on('join-group', (groupId) => {
    socket.join(groupId);
    console.log(`Socket joined group: ${groupId}`);
  });

  // Private Message Logic
  socket.on('private-message', (payload) => {
    const { from, to } = payload;
    payload.id = 'msg-' + Date.now();
    
    // 1. Send to recipient
    socket.to(to).emit('private-message', payload);
    // 2. Send back to sender (to confirm delivery and avoid duplicate logic)
    socket.emit('private-message', payload);
  });

  // Group Message Logic
  socket.on('group-message', (payload) => {
    const { groupId } = payload;
    payload.id = 'msg-' + Date.now();
    
    // Broadcast to everyone in the group room (including sender)
    io.to(groupId).emit('group-message', payload);
  });

  // Group Creation Logic
  socket.on('create-group', (group) => {
    console.log('Broadcasting new group:', group.name);
    // Notify EVERYONE that a new group exists
    io.emit('new-group', group); 
  });

  socket.on('disconnect', () => console.log('Client disconnected'));
});

server.listen(3000, () => console.log(`Server listening on 3000`));