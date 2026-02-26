import { useGetReportedChats } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import RequireAdmin from '../../components/auth/RequireAdmin';

export default function ReportedChatsPage() {
  const { data: reportedChats = [] } = useGetReportedChats();

  return (
    <RequireAdmin>
      <div className="container space-y-8 px-4 py-8">
        <div>
          <h1 className="text-3xl font-bold">Reported Chats</h1>
          <p className="mt-2 text-muted-foreground">Review reported chat threads</p>
        </div>

        {reportedChats.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center text-muted-foreground">
              No reported chats
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {reportedChats.map((chat) => (
              <Card key={chat.id.toString()}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Chat #{chat.id.toString()}</CardTitle>
                    <Badge variant="destructive">Reported</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {chat.messages.length} messages
                  </p>
                  {chat.shopId && (
                    <p className="text-sm text-muted-foreground">
                      Shop ID: {chat.shopId.toString()}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </RequireAdmin>
  );
}
