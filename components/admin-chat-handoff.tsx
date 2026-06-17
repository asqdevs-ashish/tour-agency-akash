'use client'

import { useState } from 'react'
import { Send, Copy, CheckCircle2, AlertCircle, Plus, Edit3, Trash2, Search, Settings, Bot, User as UserIcon, MessageSquare, History, X, Save } from 'lucide-react'

interface ChatSession {
  id: string
  userName: string
  userImage: string
  lastMessage: string
  timestamp: string
  isActive: boolean
  handler: 'AI Bot' | 'Admin'
  unreadCount: number
  email: string
  language: string
}

interface MessageThread {
  id: string
  role: 'user' | 'bot' | 'admin'
  sender: string
  content: string
  timestamp: string
}

interface AIQuickResponse {
  id: string
  label: string
  message: string
}

const MOCK_SESSIONS: ChatSession[] = [
  { id: '1', userName: 'Sarah Johnson', userImage: '', lastMessage: 'Can you customize the Rajasthan tour?', timestamp: '2 min ago', isActive: true, handler: 'AI Bot', unreadCount: 0, email: 'sarah@example.com', language: 'English' },
  { id: '2', userName: 'Marco Rossi', userImage: '', lastMessage: 'Thank you so much for the amazing experience!', timestamp: '15 min ago', isActive: true, handler: 'Admin', unreadCount: 1, email: 'marco@example.com', language: 'Italian' },
  { id: '3', userName: 'Emma Chen', userImage: '', lastMessage: 'What are the payment options?', timestamp: '45 min ago', isActive: false, handler: 'AI Bot', unreadCount: 0, email: 'emma@example.com', language: 'Chinese' },
]

const DEFAULT_RESPONSES: AIQuickResponse[] = [
  { id: 'r1', label: 'Welcome', message: 'Welcome to India Tours! How can I help you plan your trip?' },
  { id: 'r2', label: 'Pricing', message: 'Our tours start from $899 per person. Prices vary based on duration and inclusions.' },
  { id: 'r3', label: 'Customization', message: 'Yes, all our tours can be customized to your preferences! Just let me know what you need.' },
  { id: 'r4', label: 'Booking', message: 'To proceed with booking, I need your preferred dates and the number of travelers.' },
]

export default function AdminChatHandoff() {
  const [sessions, setSessions] = useState<ChatSession[]>(MOCK_SESSIONS)
  const [selectedSession, setSelectedSession] = useState<ChatSession | null>(MOCK_SESSIONS[0])
  const [isAIEnabled, setIsAIEnabled] = useState(true)
  const [quickResponses, setQuickResponses] = useState<AIQuickResponse[]>(DEFAULT_RESPONSES)
  const [messages, setMessages] = useState<MessageThread[]>([
    { id: '1', role: 'user', sender: 'Sarah Johnson', content: "Hi, I'm interested in the Taj Mahal tour. Can it be customized?", timestamp: '10:30 AM' },
    { id: '2', role: 'bot', sender: 'India Tours AI', content: 'Absolutely! Our tours are fully customizable. Could you tell me more about your preferences?', timestamp: '10:31 AM' },
    { id: '3', role: 'user', sender: 'Sarah Johnson', content: 'Can you customize the Rajasthan tour?', timestamp: '10:45 AM' },
  ])
  const [inputValue, setInputValue] = useState('')
  const [showUserManager, setShowUserManager] = useState(false)
  const [showResponseManager, setShowResponseManager] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [editingResponse, setEditingResponse] = useState<AIQuickResponse | null>(null)
  const [editLabel, setEditLabel] = useState('')
  const [editMessage, setEditMessage] = useState('')
  const [newUserName, setNewUserName] = useState('')
  const [newUserEmail, setNewUserEmail] = useState('')
  const [newUserLang, setNewUserLang] = useState('English')
  const [aiTemperature, setAiTemperature] = useState(0.7)

  const handleSendMessage = () => {
    if (!inputValue.trim() || !selectedSession) return
    const newMessage: MessageThread = {
      id: (messages.length + 1).toString(),
      role: 'admin',
      sender: 'You (Admin)',
      content: inputValue,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
    setMessages(prev => [...prev, newMessage])
    setInputValue('')
  }

  const handleQuickResponse = (response: AIQuickResponse) => {
    if (!selectedSession) return
    const newMessage: MessageThread = {
      id: (messages.length + 1).toString(),
      role: 'admin',
      sender: 'You (Admin)',
      content: response.message,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
    setMessages(prev => [...prev, newMessage])
  }

  const handleAddUser = () => {
    if (!newUserName || !newUserEmail) return
    const newSession: ChatSession = {
      id: `user-${Date.now()}`,
      userName: newUserName,
      userImage: '',
      lastMessage: 'New conversation started',
      timestamp: 'Just now',
      isActive: true,
      handler: 'Admin',
      unreadCount: 0,
      email: newUserEmail,
      language: newUserLang,
    }
    setSessions(prev => [newSession, ...prev])
    setNewUserName('')
    setNewUserEmail('')
    setNewUserLang('English')
  }

  const handleDeleteSession = (id: string) => {
    setSessions(prev => prev.filter(s => s.id !== id))
    if (selectedSession?.id === id) setSelectedSession(null)
  }

  const handleSaveResponse = () => {
    if (!editLabel || !editMessage) return
    if (editingResponse) {
      setQuickResponses(prev => prev.map(r => r.id === editingResponse.id ? { ...r, label: editLabel, message: editMessage } : r))
    } else {
      setQuickResponses(prev => [...prev, { id: `r${Date.now()}`, label: editLabel, message: editMessage }])
    }
    setEditingResponse(null)
    setEditLabel('')
    setEditMessage('')
  }

  const handleDeleteResponse = (id: string) => {
    setQuickResponses(prev => prev.filter(r => r.id !== id))
  }

  const filteredSessions = sessions.filter(s => s.userName.toLowerCase().includes(searchTerm.toLowerCase()) || s.email.toLowerCase().includes(searchTerm.toLowerCase()))

  return (
    <div className="flex flex-col h-[calc(100vh-10rem)] animate-fade-in">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => { setShowUserManager(true); setShowResponseManager(false); setShowSettings(false) }} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${showUserManager ? 'bg-primary text-primary-foreground' : 'bg-card border border-border text-foreground hover:border-primary/50'}`}>
            <UserIcon className="w-4 h-4" /> Users
          </button>
          <button onClick={() => { setShowResponseManager(true); setShowUserManager(false); setShowSettings(false) }} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${showResponseManager ? 'bg-primary text-primary-foreground' : 'bg-card border border-border text-foreground hover:border-primary/50'}`}>
            <Bot className="w-4 h-4" /> Quick Replies
          </button>
          <button onClick={() => { setShowSettings(true); setShowUserManager(false); setShowResponseManager(false) }} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${showSettings ? 'bg-primary text-primary-foreground' : 'bg-card border border-border text-foreground hover:border-primary/50'}`}>
            <Settings className="w-4 h-4" /> Settings
          </button>
        </div>
      </div>

      {/* Modals */}
      {showUserManager && (
        <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 overflow-y-auto py-8 px-4" onClick={() => setShowUserManager(false)}>
          <div className="bg-card rounded-2xl max-w-lg w-full border border-border shadow-2xl animate-fade-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h2 className="text-xl font-bold text-foreground">Manage Users</h2>
              <button onClick={() => setShowUserManager(false)} className="p-1 hover:bg-secondary rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex gap-2">
                <input type="text" value={newUserName} onChange={e => setNewUserName(e.target.value)} placeholder="User name..." className="flex-1 px-4 py-2 bg-background border border-border rounded-lg text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
                <input type="email" value={newUserEmail} onChange={e => setNewUserEmail(e.target.value)} placeholder="Email..." className="flex-1 px-4 py-2 bg-background border border-border rounded-lg text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
                <select value={newUserLang} onChange={e => setNewUserLang(e.target.value)} className="px-3 py-2 bg-background border border-border rounded-lg text-sm">
                  <option>English</option><option>French</option><option>Spanish</option><option>German</option><option>Italian</option>
                </select>
                <button onClick={handleAddUser} disabled={!newUserName || !newUserEmail} className="px-4 py-2 bg-primary text-primary-foreground rounded-lg disabled:opacity-50 hover:bg-primary/90"><Plus className="w-4 h-4" /></button>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto scrollbar-thin">
                {filteredSessions.map(s => (
                  <div key={s.id} className="flex items-center justify-between p-3 bg-background border border-border rounded-lg hover:bg-secondary/30 transition-colors">
                    <div>
                      <div className="text-sm font-semibold text-foreground">{s.userName}</div>
                      <div className="text-xs text-muted-foreground">{s.email} • {s.language}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-1 rounded-full ${s.handler === 'AI Bot' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700' : 'bg-green-100 dark:bg-green-900/30 text-green-700'}`}>{s.handler}</span>
                      <button onClick={() => handleDeleteSession(s.id)} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg"><Trash2 className="w-3.5 h-3.5 text-red-500" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {showResponseManager && (
        <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 overflow-y-auto py-8 px-4" onClick={() => setShowResponseManager(false)}>
          <div className="bg-card rounded-2xl max-w-lg w-full border border-border shadow-2xl animate-fade-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h2 className="text-xl font-bold text-foreground">Manage Quick Replies</h2>
              <button onClick={() => setShowResponseManager(false)} className="p-1 hover:bg-secondary rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-4">
              <button onClick={() => { setEditingResponse(null); setEditLabel(''); setEditMessage('') }} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-semibold hover:bg-primary/90 transition-all hover:scale-105">
                <Plus className="w-4 h-4" /> Add Quick Reply
              </button>
              {(editingResponse !== null || editLabel) && (
                <div className="space-y-3 p-4 bg-secondary/50 border border-border rounded-xl">
                  <input type="text" value={editLabel} onChange={e => setEditLabel(e.target.value)} placeholder="Label (e.g. Welcome)" className="w-full px-4 py-2 bg-background border border-border rounded-lg text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  <textarea value={editMessage} onChange={e => setEditMessage(e.target.value)} rows={3} placeholder="Reply message..." className="w-full px-4 py-2 bg-background border border-border rounded-lg text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
                  <div className="flex gap-2">
                    <button onClick={() => { setEditingResponse(null); setEditLabel(''); setEditMessage('') }} className="px-4 py-2 bg-secondary border border-border rounded-lg text-sm">Cancel</button>
                    <button onClick={handleSaveResponse} disabled={!editLabel || !editMessage} className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm disabled:opacity-50 flex items-center gap-2"><Save className="w-4 h-4" /> Save</button>
                  </div>
                </div>
              )}
              <div className="space-y-2 max-h-60 overflow-y-auto scrollbar-thin">
                {quickResponses.map(r => (
                  <div key={r.id} className="flex items-start justify-between p-3 bg-background border border-border rounded-lg hover:bg-secondary/30 transition-colors group">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-foreground">{r.label}</div>
                      <div className="text-xs text-muted-foreground truncate">{r.message}</div>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                      <button onClick={() => { setEditingResponse(r); setEditLabel(r.label); setEditMessage(r.message) }} className="p-1 hover:bg-secondary rounded-lg"><Edit3 className="w-3.5 h-3.5 text-primary" /></button>
                      <button onClick={() => handleDeleteResponse(r.id)} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg"><Trash2 className="w-3.5 h-3.5 text-red-500" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {showSettings && (
        <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 overflow-y-auto py-8 px-4" onClick={() => setShowSettings(false)}>
          <div className="bg-card rounded-2xl max-w-md w-full border border-border shadow-2xl animate-fade-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h2 className="text-xl font-bold text-foreground">AI Settings</h2>
              <button onClick={() => setShowSettings(false)} className="p-1 hover:bg-secondary rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-6">
              <div>
                <label className="text-sm font-semibold text-foreground block mb-2">AI Assistant Status</label>
                <div className="flex items-center justify-between p-4 bg-background border border-border rounded-xl">
                  <div>
                    <div className="font-medium text-foreground">AI Enabled</div>
                    <div className="text-xs text-muted-foreground">Allow AI to handle initial responses</div>
                  </div>
                  <button onClick={() => setIsAIEnabled(!isAIEnabled)} className={`relative w-14 h-7 rounded-full transition-colors ${isAIEnabled ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'}`}>
                    <div className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform ${isAIEnabled ? 'translate-x-7' : ''}`} />
                  </button>
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold text-foreground block mb-2">AI Creativity (Temperature)</label>
                <div className="flex items-center gap-3">
                  <input type="range" min="0" max="1" step="0.1" value={aiTemperature} onChange={e => setAiTemperature(parseFloat(e.target.value))} className="flex-1 accent-primary" />
                  <span className="text-sm font-semibold text-foreground w-8 text-right">{aiTemperature}</span>
                </div>
                <div className="flex justify-between text-xs text-muted-foreground mt-1"><span>Precise</span><span>Creative</span></div>
              </div>
              <div>
                <label className="text-sm font-semibold text-foreground block mb-2">Auto-Response Language</label>
                <select className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30">
                  <option>Auto-Detect</option><option>English</option><option>French</option><option>Spanish</option><option>German</option><option>Hindi</option><option>Japanese</option>
                </select>
              </div>
              <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl">
                <div className="text-sm font-semibold text-amber-700 dark:text-amber-400 mb-1">💡 Tip</div>
                <div className="text-xs text-amber-600 dark:text-amber-300">Lower temperature = more consistent responses. Higher temperature = more creative but varied responses.</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Chat Area */}
      <div className="flex flex-1 min-h-0 bg-card border border-border rounded-2xl overflow-hidden">
        {/* Sessions Sidebar */}
        <div className="hidden sm:block w-56 lg:w-72 border-r border-border overflow-y-auto flex-shrink-0 bg-background/50">
          <div className="p-3">
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Search users..." className="w-full pl-9 pr-3 py-2 bg-background border border-border rounded-lg text-xs text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div className="space-y-1">
              {filteredSessions.map(session => (
                <button key={session.id} onClick={() => setSelectedSession(session)}
                  className={`w-full p-3 rounded-xl text-left transition-all duration-200 ${
                    selectedSession?.id === session.id ? 'bg-primary text-primary-foreground shadow-md' : 'hover:bg-secondary text-foreground'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-sm font-bold">{session.userName.charAt(0)}</div>
                      {session.isActive && <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-background" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold truncate">{session.userName}</div>
                      <div className={`text-xs truncate ${selectedSession?.id === session.id ? 'text-white/70' : 'text-muted-foreground'}`}>{session.lastMessage}</div>
                    </div>
                    {session.unreadCount > 0 && (
                      <div className="w-5 h-5 rounded-full bg-accent text-accent-foreground text-xs flex items-center justify-center font-bold">{session.unreadCount}</div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 flex flex-col min-w-0">
          {selectedSession ? (
            <>
              <div className="px-4 sm:px-6 py-3 border-b border-border bg-background/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-sm font-bold">{selectedSession.userName.charAt(0)}</div>
                  <div>
                    <div className="font-semibold text-sm text-foreground">{selectedSession.userName}</div>
                    <div className="text-xs text-muted-foreground">{selectedSession.handler === 'AI Bot' ? '🤖 AI handling' : '👤 You are handling'}</div>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3 scrollbar-thin">
                {messages.map(m => (
                  <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-start' : 'justify-end'} animate-fade-in`}>
                    <div className={`max-w-xs sm:max-w-sm px-4 py-2.5 rounded-2xl ${
                      m.role === 'user' ? 'bg-secondary text-foreground rounded-bl-none' :
                      m.role === 'bot' ? 'bg-blue-50 dark:bg-blue-900/20 text-foreground border border-blue-200 dark:border-blue-800 rounded-br-none' :
                      'bg-primary text-primary-foreground rounded-br-none'
                    }`}>
                      <div className="flex items-center gap-2 mb-0.5"><span className="text-[10px] font-semibold opacity-70">{m.sender}</span></div>
                      <p className="text-sm">{m.content}</p>
                      <span className="text-[10px] opacity-50 block mt-0.5">{m.timestamp}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Responses */}
              <div className="px-4 sm:px-6 py-2 border-t border-border bg-background/50 overflow-x-auto">
                <div className="flex gap-2">
                  {quickResponses.map(r => (
                    <button key={r.id} onClick={() => handleQuickResponse(r)} className="flex-shrink-0 px-3 py-1.5 bg-secondary border border-border rounded-full text-xs font-medium text-foreground hover:bg-secondary/80 hover:border-primary/50 transition-all whitespace-nowrap">
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Input */}
              <div className="border-t border-border p-3 sm:p-4">
                <form onSubmit={e => { e.preventDefault(); handleSendMessage() }} className="flex gap-2">
                  <input type="text" value={inputValue} onChange={e => setInputValue(e.target.value)} placeholder="Type your message..." className="flex-1 px-4 py-2.5 bg-background border border-border rounded-xl text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all" />
                  <button type="submit" disabled={!inputValue.trim()} className="p-2.5 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 disabled:opacity-50 transition-all hover:scale-105 active:scale-95">
                    <Send className="w-5 h-5" />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center"><MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" /><p className="text-muted-foreground">Select a chat session to view messages</p></div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
