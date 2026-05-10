const chatForm = document.getElementById('chatForm');
const messageInput = document.getElementById('messageInput');
const messageWindow = document.getElementById('messageWindow');
const STORAGE_KEY = 'chatHistory';

const botReplies = [
  'Hello! How can I help you today?',
  'That sounds interesting — tell me more.',
  'I’m here to help with any questions.',
  'Nice! Want to try another topic?',
  'I can save your chat history locally in your browser.',
  'Oops, I’m still learning. Can you ask something else?',
];

function formatTime(date) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function createMessageElement(message) {
  const messageEl = document.createElement('article');
  messageEl.className = `message ${message.sender}`;
  messageEl.innerHTML = `
    <div class="text">${message.text}</div>
    <div class="meta">${message.sender === 'user' ? 'You' : 'Bot'} • ${message.time}</div>
  `;
  return messageEl;
}

function saveHistory(history) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

function loadHistory() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch (error) {
    console.warn('Could not parse chat history.', error);
    return [];
  }
}

function appendMessage(message, save = false) {
  const element = createMessageElement(message);
  messageWindow.appendChild(element);
  element.scrollIntoView({ behavior: 'smooth', block: 'end' });

  if (save) {
    const history = loadHistory();
    history.push(message);
    saveHistory(history);
  }
}

function sendUserMessage(text) {
  const message = { sender: 'user', text, time: formatTime(new Date()) };
  appendMessage(message, true);
}

function sendBotReply(text) {
  const message = { sender: 'bot', text, time: formatTime(new Date()) };
  appendMessage(message, true);
}

function chooseBotReply(userText) {
  const normalized = userText.toLowerCase();

  if (normalized.includes('hello') || normalized.includes('hi')) {
    return 'Hi there! I’m your chatbot assistant.';
  }
  if (normalized.includes('time')) {
    return `The current time is ${formatTime(new Date())}.`;
  }
  if (normalized.includes('save') || normalized.includes('history')) {
    return 'Your chat is stored locally in the browser using localStorage.';
  }
  if (normalized.includes('thanks') || normalized.includes('thank')) {
    return 'You’re welcome! Anything else you want to ask?';
  }
  return botReplies[Math.floor(Math.random() * botReplies.length)];
}

function restoreHistory() {
  const history = loadHistory();
  history.forEach((message) => {
    messageWindow.appendChild(createMessageElement(message));
  });
  if (history.length) {
    messageWindow.lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }
}

chatForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = messageInput.value.trim();
  if (!text) return;

  sendUserMessage(text);
  messageInput.value = '';
  messageInput.focus();

  setTimeout(() => {
    sendBotReply(chooseBotReply(text));
  }, 550);
});

window.addEventListener('DOMContentLoaded', () => {
  restoreHistory();
});
