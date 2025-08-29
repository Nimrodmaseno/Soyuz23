let socket;
let currentUser = '';
let currentRoom = 'general';
let serverUrl = 'http://localhost:5000';

function joinChat() {
    const usernameInput = document.getElementById('usernameInput');
    const roomInput = document.getElementById('roomInput');
    const serverInput = document.getElementById('serverInput');
    
    const username = usernameInput.value.trim();
    const room = roomInput.value.trim() || 'general';
    serverUrl = serverInput.value.trim() || 'http://localhost:5000';
    
    if (!username) {
        alert('Please enter a username');
        return;
    }
    
    currentUser = username;
    currentRoom = room;
    
    // Connect to Socket.io server
    socket = io(serverUrl);
    
    // Set up event listeners
    setupSocketListeners();
    
    // Join the room
    socket.emit('user_join', {
        username: username,
        room: room
    });
    
    // Switch to chat screen
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('chatScreen').style.display = 'flex';
    document.getElementById('roomName').textContent = `${room} Room`;
    
    // Focus on message input
    setTimeout(() => {
        document.getElementById('messageInput').focus();
    }, 100);
}

function setupSocketListeners() {
    // Handle incoming messages
    socket.on('receive_message', (data) => {
        addMessageToChat(data);
    });
    
    // Handle user join/leave notifications
    socket.on('user_joined', (data) => {
        addSystemMessage(`${data.username} joined the chat`);
    });
    
    socket.on('user_left', (data) => {
        addSystemMessage(`${data.username} left the chat`);
    });
    
    // Handle users list updates
    socket.on('users_list', (users) => {
        updateUsersList(users);
    });
    
    // Handle typing indicators
    socket.on('user_typing', (username) => {
        showTypingIndicator(`${username} is typing...`);
    });
    
    socket.on('user_stop_typing', () => {
        hideTypingIndicator();
    });
    
    // Handle connection events
    socket.on('connect', () => {
        console.log('Connected to server');
    });
    
    socket.on('disconnect', () => {
        addSystemMessage('Disconnected from server');
    });
    
    socket.on('connect_error', (error) => {
        console.error('Connection error:', error);
        alert('Failed to connect to chat server. Please check the server URL and try again.');
        document.getElementById('loginScreen').style.display = 'flex';
        document.getElementById('chatScreen').style.display = 'none';
    });
}

function sendMessage() {
    const messageInput = document.getElementById('messageInput');
    const message = messageInput.value.trim();
    
    if (message && socket) {
        socket.emit('send_message', {
            message: message
        });
        
        messageInput.value = '';
        hideTypingIndicator();
    }
}

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    } else if (socket) {
        socket.emit('typing_start');
        clearTimeout(window.typingTimer);
        window.typingTimer = setTimeout(() => {
            socket.emit('typing_stop');
        }, 1000);
    }
}

function addMessageToChat(data) {
    const messagesContainer = document.getElementById('messagesContainer');
    const messageElement = document.createElement('div');
    
    messageElement.className = `message ${data.username === currentUser ? 'own' : 'other'}`;
    messageElement.innerHTML = `
        <div class="message-header">${data.username}</div>
        <div class="message-text">${data.message}</div>
        <div class="message-time">${new Date(data.timestamp).toLocaleTimeString()}</div>
    `;
    
    messagesContainer.appendChild(messageElement);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function addSystemMessage(message) {
    const messagesContainer = document.getElementById('messagesContainer');
    const messageElement = document.createElement('div');
    
    messageElement.className = 'system-message';
    messageElement.textContent = message;
    
    messagesContainer.appendChild(messageElement);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function updateUsersList(users) {
    const usersList = document.getElementById('usersList');
    const onlineUsers = document.getElementById('onlineUsers');
    
    usersList.innerHTML = '';
    onlineUsers.textContent = `${users.length} online`;
    
    users.forEach(user => {
        const li = document.createElement('li');
        li.textContent = user;
        usersList.appendChild(li);
    });
}

function showTypingIndicator(message) {
    const indicator = document.getElementById('typingIndicator');
    indicator.textContent = message;
    indicator.style.display = 'block';
}

function hideTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    indicator.style.display = 'none';
}

