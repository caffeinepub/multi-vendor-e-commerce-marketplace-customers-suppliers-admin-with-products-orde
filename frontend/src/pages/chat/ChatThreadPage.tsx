import { useState } from 'react';
import { useParams } from '@tanstack/react-router';
import { useGetMessages, useSendMessage } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Send } from 'lucide-react';
import { toast } from 'sonner';
import RequireAuth from '../../components/auth/RequireAuth';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';

export default function ChatThreadPage() {
  const { chatId } = useParams({ from: '/chat/$chatId' });
  const { identity } = useInternetIdentity();
  const { data: messages = [] } = useGetMessages(BigInt(chatId));
  const sendMessage = useSendMessage();
  const [content, setContent] = useState('');

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!content.trim()) {
      return;
    }

    try {
      await sendMessage.mutateAsync({
        chatId: BigInt(chatId),
        content: content.trim(),
      });
      setContent('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to send message');
    }
  };

  return (
    <RequireAuth>
      <div className="container max-w-4xl space-y-4 px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Chat</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="h-[400px] space-y-2 overflow-y-auto rounded-lg border p-4">
              {messages.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground">No messages yet</p>
              ) : (
                messages.map((msg, index) => {
                  const isOwn = identity && msg.sender.toString() === identity.getPrincipal().toString();
                  return (
                    <div
                      key={index}
                      className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[70%] rounded-lg p-3 ${
                          isOwn ? 'bg-primary text-primary-foreground' : 'bg-muted'
                        }`}
                      >
                        <p className="text-sm">{msg.content}</p>
                        <p className="mt-1 text-xs opacity-70">
                          {new Date(Number(msg.timestamp) / 1000000).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            <form onSubmit={handleSend} className="flex gap-2">
              <Input
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Type a message..."
                disabled={sendMessage.isPending}
              />
              <Button type="submit" disabled={sendMessage.isPending}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </RequireAuth>
  );
}
