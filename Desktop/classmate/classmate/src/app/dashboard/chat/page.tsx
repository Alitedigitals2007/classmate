'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import {
  MessageSquare,
  Users,
  Search,
  Send,
  MoreVertical,
  Paperclip,
  Smile,
  Mic,
  Settings,
  Bell,
  X,
  Check,
  Loader2,
  UserPlus,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSession } from 'next-auth/react';
import { useChats, useChatMessages, useSendMessage, useCreateChat, useStudents } from '@/hooks/use-api';
import type { Message, Chat } from '@/types';

export default function ChatPage() {
  const { data: session } = useSession();
  const user = session?.user as any;
  const { data: chats, isLoading: chatsLoading } = useChats();
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const { data: messages, isLoading: messagesLoading } = useChatMessages(activeChatId ?? undefined);
  const { data: studentsData, isLoading: studentsLoading } = useStudents();
  const sendMessage = useSendMessage();
  const createChat = useCreateChat();
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'chats' | 'contacts'>('chats');
  const [showNewChatDialog, setShowNewChatDialog] = useState(false);
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([]);
  const [isGroupChat, setIsGroupChat] = useState(false);
  const [groupName, setGroupName] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);

  const currentUserId = user?.id || '';

  useEffect(() => {
    if (chats && chats.length > 0 && !activeChatId) {
      setActiveChatId(chats[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chats]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChatId) return;

    await sendMessage.mutateAsync({
      chatId: activeChatId,
      content: newMessage,
      type: 'TEXT',
      replyToId: replyingTo?.id || null,
    });

    setNewMessage('');
    setReplyingTo(null);
    scrollToBottom();
  };

  const handleReply = (message: Message) => {
    setReplyingTo(message);
    document.querySelector('textarea')?.focus();
  };

  const handleCreateChat = async (participantIds: string[], isGroup: boolean, name?: string) => {
    if (participantIds.length === 0) return;

    const result = await createChat.mutateAsync({
      participantIds,
      name: isGroup ? name : undefined,
      type: isGroup ? 'GROUP' : 'DIRECT',
    }) as Chat;

    setActiveChatId(result.id);
    setShowNewChatDialog(false);
    setSelectedParticipants([]);
    setGroupName('');
    setIsGroupChat(false);
  };

  const students = (studentsData as any)?.students ?? [];
  const filteredChats = (chats || []).filter(chat => {
    const name = chat.name || chat.participants.find(p => p.userId !== currentUserId)?.user?.name || '';
    return name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const activeChat = activeChatId ? (chats || []).find(c => c.id === activeChatId) : null;
  const otherParticipant = activeChat?.participants.find(p => p.userId !== currentUserId);

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return date.toLocaleDateString();
  };

  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  if (chatsLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex h-16 items-center gap-4 border-b bg-background px-4">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'chats' | 'contacts')} className="flex-1">
          <TabsList className="grid w-full grid-cols-2 bg-transparent">
            <TabsTrigger value="chats" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <MessageSquare className="mr-2 h-4 w-4" />
              Chats
            </TabsTrigger>
            <TabsTrigger value="contacts" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Users className="mr-2 h-4 w-4" />
              Contacts
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <Button variant="ghost" size="icon" onClick={() => { setShowNewChatDialog(true); setSelectedParticipants([]); setIsGroupChat(false); setGroupName(''); }}>
          <MessageSquare className="h-5 w-5" />
          <span className="sr-only">New chat</span>
        </Button>
      </div>

      {/* Search */}
      <div className="border-b px-4 py-3">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={activeTab === 'chats' ? 'Search conversations...' : 'Search contacts...'}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Chat List / Contacts */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'chats' ? (
          <ScrollArea className="h-full">
            <div className="p-2 space-y-1">
              {filteredChats.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                  <MessageSquare className="h-12 w-12 mb-4 opacity-50" />
                  <p className="text-center">No conversations yet</p>
                  <Button variant="outline" className="mt-4" onClick={() => setShowNewChatDialog(true)}>
                    Start a new chat
                  </Button>
                </div>
              ) : (
                filteredChats.map(chat => {
                  const otherUser = chat.participants.find(p => p.userId !== currentUserId);
                  const lastMessage = chat.messages[chat.messages.length - 1];
                  const unreadCount = lastMessage && lastMessage.senderId !== currentUserId && 
                    (!otherUser?.lastReadAt || new Date(lastMessage.createdAt) > new Date(otherUser.lastReadAt)) ? 1 : 0;

                  return (
                    <Button
                      key={chat.id}
                      variant={activeChatId === chat.id ? 'default' : 'ghost'}
                      className="w-full justify-start gap-3 p-3"
                      onClick={() => setActiveChatId(chat.id)}
                    >
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={otherUser?.user?.image || undefined} alt={otherUser?.user?.name || 'Group'} />
                        <AvatarFallback className="text-xs">
                          {chat.type === 'GROUP' ? <Users className="h-5 w-5" /> : getInitials(otherUser?.user?.name || 'U')}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0 text-left">
                        <div className="flex items-center justify-between">
                          <p className="font-medium truncate">{chat.name || otherUser?.user?.name || 'Unknown'}</p>
                          <p className="text-xs text-muted-foreground whitespace-nowrap ml-2">{formatTime(chat.updatedAt)}</p>
                        </div>
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-muted-foreground truncate">
                            {lastMessage ? (lastMessage.senderId === currentUserId ? 'You: ' : '') + (lastMessage.type !== 'TEXT' ? `📎 ${lastMessage.type}` : lastMessage.content) : 'No messages yet'}
                          </p>
                          {unreadCount > 0 && <Badge variant="default" className="ml-2 h-5 px-1.5 text-xs">1</Badge>}
                        </div>
                      </div>
                    </Button>
                  );
                })
              )}
            </div>
          </ScrollArea>
        ) : (
          <ScrollArea className="h-full">
            <div className="p-2 space-y-1">
              {students.filter((s: any) => 
                s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                s.matricNumber.toLowerCase().includes(searchTerm.toLowerCase())
              ).map((student: any) => (
                <Button
                  key={student.id}
                  variant="ghost"
                  className="w-full justify-start gap-3 p-3"
                  onClick={async () => {
                    const existingChat = (chats || []).find(c => 
                      c.type === 'DIRECT' && 
                      c.participants.some(p => p.userId === student.id) &&
                      c.participants.length === 2
                    );
                    if (existingChat) {
                      setActiveChatId(existingChat.id);
                    } else {
                      await handleCreateChat([student.id], false);
                    }
                  }}
                >
                  <Avatar className="h-10 w-10">
                    <AvatarFallback>{getInitials(student.fullName)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0 text-left">
                    <p className="font-medium truncate">{student.fullName}</p>
                    <p className="text-sm text-muted-foreground truncate">{student.matricNumber} • {student.level} Level</p>
                  </div>
                </Button>
              ))}
            </div>
          </ScrollArea>
        )}
      </div>

      {/* Chat Area */}
      {activeChatId && activeChat ? (
        <div className="flex-1 flex flex-col border-l bg-background">
          {/* Chat Header */}
          <div className="flex h-16 items-center gap-3 border-b px-4">
            <Avatar className="h-10 w-10">
              <AvatarImage src={otherParticipant?.user?.image || undefined} alt={activeChat.name || otherParticipant?.user?.name || ''} />
              <AvatarFallback className="text-xs">
                {activeChat.type === 'GROUP' ? <Users className="h-5 w-5" /> : getInitials(otherParticipant?.user?.name || 'U')}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{activeChat.name || otherParticipant?.user?.name || 'Unknown'}</p>
              <p className="text-xs text-muted-foreground truncate">
                {activeChat.type === 'GROUP' 
                  ? `${activeChat._count?.participants || 0} members` 
                  : otherParticipant?.user?.email || ''}
              </p>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>View members</DropdownMenuItem>
                <DropdownMenuItem>Search messages</DropdownMenuItem>
                <DropdownMenuItem>Notifications</DropdownMenuItem>
                <Separator />
                <DropdownMenuItem className="text-destructive">Leave chat</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Messages */}
          <ScrollArea className="flex-1 overflow-y-auto p-4 space-y-4">
            {(messages || []).map((message, index) => {
              const isOwn = message.senderId === currentUserId;
              const showTime = index === 0 || 
                new Date(message.createdAt).getTime() - new Date((messages || [])[index - 1]?.createdAt || 0).getTime() > 300000;
              const prevMessage = (messages || [])[index - 1];
              const showAvatar = !prevMessage || prevMessage.senderId !== message.senderId;

              return (
                <div key={message.id} className={cn('flex gap-2', isOwn && 'flex-row-reverse')}>
                  {showAvatar && !isOwn && (
                    <Avatar className="h-8 w-8 shrink-0">
                      <AvatarFallback className="text-xs">{getInitials(message.sender?.name || 'U')}</AvatarFallback>
                    </Avatar>
                  )}
                  <div className={cn('flex flex-col max-w-[70%]', isOwn ? 'items-end' : 'items-start')}>
                    {!isOwn && showAvatar && (
                      <p className="text-xs text-muted-foreground ml-1 mb-1">{message.sender?.name || 'Unknown'}</p>
                    )}
                    {message.replyTo && (
                      <div className={cn('mb-1 p-2 rounded-lg bg-muted/50 border-l-2 border-primary', isOwn ? 'ml-auto' : 'mr-auto')}>
                        <p className="text-xs font-medium text-muted-foreground">{message.replyTo.senderId === currentUserId ? 'You' : message.replyTo.sender?.name}</p>
                        <p className="text-sm line-clamp-1">{message.replyTo.type !== 'TEXT' ? `📎 ${message.replyTo.type}` : message.replyTo.content}</p>
                      </div>
                    )}
                    <div
                      className={cn(
                        'relative rounded-2xl px-4 py-2 max-w-[70%]',
                        isOwn
                          ? 'bg-primary text-primary-foreground rounded-tr-sm'
                          : 'bg-muted rounded-tl-sm'
                      )}
                    >
                      {message.type === 'TEXT' ? (
                        <p className="whitespace-pre-wrap">{message.content}</p>
                      ) : message.type === 'IMAGE' ? (
                        <img src={message.fileUrl || ''} alt={message.fileName || 'Image'} className="max-w-full rounded-lg" /> // eslint-disable-line @next/next/no-img-element
                      ) : (
                        <div className="flex items-center gap-3 p-2 bg-background/50 rounded-lg">
                          <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                            <Paperclip className="h-5 w-5 text-muted-foreground" />
                          </div>
                          <div>
                            <p className="font-medium">{message.fileName}</p>
                            <p className="text-xs text-muted-foreground">
                              {message.fileSize ? `${(message.fileSize / 1024).toFixed(1)} KB` : ''}
                            </p>
                          </div>
                        </div>
                      )}
                      <div className={cn('flex items-center gap-1 mt-1 text-xs opacity-70', isOwn ? 'justify-end' : 'justify-start')}>
                        <span>{formatTime(message.createdAt)}</span>
                        {isOwn && message.isEdited && <span className="text-[10px]">edited</span>}
                      </div>
                    </div>
                    {showTime && (
                      <div className={cn('text-xs text-muted-foreground mt-1', isOwn ? 'mr-10' : 'ml-10')}>
                        {new Date(message.createdAt).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
            {messagesLoading && <Loader2 className="mx-auto h-4 w-4 animate-spin text-muted-foreground" />}
          </ScrollArea>

          {/* Message Input */}
          <div className="border-t p-4">
            {replyingTo && (
              <div className="flex items-center gap-2 mb-2 p-2 bg-muted rounded-lg">
                <div className="flex-1 border-l-2 border-primary pl-2">
                  <p className="text-xs font-medium text-muted-foreground">Replying to {replyingTo.senderId === currentUserId ? 'You' : replyingTo.sender?.name}</p>
                  <p className="text-sm line-clamp-1">{replyingTo.type !== 'TEXT' ? `📎 ${replyingTo.type}` : replyingTo.content}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setReplyingTo(null)}><X className="h-4 w-4" /></Button>
              </div>
            )}
            <form onSubmit={handleSendMessage} className="flex items-end gap-2">
              <Button type="button" variant="outline" size="icon" className="h-10 w-10"><Paperclip className="h-4 w-4" /></Button>
              <div className="flex-1 relative">
                <Textarea
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="pr-12 min-h-[44px] max-h-[150px] resize-none"
                  rows={1}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(e); } }}
                />
              </div>
              <Button type="submit" disabled={!newMessage.trim() || sendMessage.isPending} size="icon" className="h-10 w-10">
                {sendMessage.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </form>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground bg-muted/30 border-l">
          <MessageSquare className="h-16 w-16 mb-4 opacity-30" />
          <h3 className="text-lg font-medium">Select a conversation</h3>
          <p className="text-sm mt-1">Choose a chat from the list or start a new one</p>
          <Button variant="outline" className="mt-4" onClick={() => setShowNewChatDialog(true)}>
            <MessageSquare className="mr-2 h-4 w-4" />
            New Chat
          </Button>
        </div>
      )}

      {/* New Chat Dialog */}
      <Dialog open={showNewChatDialog} onOpenChange={setShowNewChatDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{isGroupChat ? 'New Group Chat' : 'New Direct Message'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {isGroupChat && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Group Name</label>
                <Input value={groupName} onChange={e => setGroupName(e.target.value)} placeholder="Enter group name" />
              </div>
            )}
            <div className="space-y-2 max-h-60 overflow-y-auto">
              <label className="text-sm font-medium">Select Participants</label>
              {students.map((student: any) => (
                <label key={student.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedParticipants.includes(student.id)}
                    onChange={e => setSelectedParticipants(prev => 
                      e.target.checked ? [...prev, student.id] : prev.filter(id => id !== student.id)
                    )}
                    className="h-4 w-4 rounded border-input"
                  />
                  <Avatar className="h-8 w-8"><AvatarFallback className="text-xs">{getInitials(student.fullName)}</AvatarFallback></Avatar>
                  <div className="flex-1">
                    <p className="font-medium">{student.fullName}</p>
                    <p className="text-xs text-muted-foreground">{student.matricNumber}</p>
                  </div>
                </label>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="group-toggle"
                checked={isGroupChat}
                onChange={e => { setIsGroupChat(e.target.checked); if (e.target.checked) setSelectedParticipants(prev => prev.slice(0, 1)); }}
                className="h-4 w-4 rounded border-input"
              />
              <label htmlFor="group-toggle" className="text-sm">Create group chat</label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setShowNewChatDialog(false)}>Cancel</Button>
              <Button onClick={() => handleCreateChat(selectedParticipants, isGroupChat, groupName)} disabled={selectedParticipants.length === 0 || createChat.isPending || (isGroupChat && !groupName.trim())}>
                {isGroupChat ? 'Create Group' : 'Start Chat'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
