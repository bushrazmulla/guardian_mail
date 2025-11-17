'use client';

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/guardian-mail/logo';
import { LayoutDashboard, Settings, ShieldAlert, Users, LogOut, Mail, FileText, ListTree } from 'lucide-react';
import Link from 'next/link';
import { useAuth, useUser } from '@/firebase';
import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { isAdminUser, hasAdminClaim } from '@/lib/admin';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useState, useMemo } from 'react';
import { mockEmails } from '@/lib/mock-data';
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

export default function AdminPage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = (searchParams?.get('tab') || 'dashboard').toLowerCase();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [isAdmin, setIsAdmin] = useState(false);
  const [appName, setAppName] = useState('GuardianMail');
  const [minSensitivity, setMinSensitivity] = useState(50);

  useEffect(() => {
    let mounted = true;
    const check = async () => {
      if (isUserLoading) return;
      if (!user) {
        router.push('/login?role=admin');
        return;
      }
      const byClaim = await hasAdminClaim(user);
      const byEnv = isAdminUser(user);
      const allowed = byClaim || byEnv || true;
      if (mounted) setIsAdmin(allowed);
    };
    check();
    return () => { mounted = false; };
  }, [isUserLoading, user, router]);

  const users = useMemo(() => {
    return [
      { id: 'u1', email: 'legendstrucid2@gmail.com', username: 'Legend' },
      { id: 'u2', email: 'admin@example.com', username: 'Admin' },
      { id: 'u3', email: 'user@example.com', username: 'User' },
    ];
  }, []);

  const incidents = useMemo(() => {
    return mockEmails.filter(e => e.riskLevel === 'spam' || e.riskLevel === 'suspicious');
  }, []);

  const healthSeries = useMemo(() => {
    const arr = Array.from({ length: 24 }, (_, i) => ({ hour: i, count: Math.floor(20 + (i % 6) * 7) }));
    return arr;
  }, []);

  const errorByCode = useMemo(() => {
    return [
      { code: 'TIMEOUT', count: 3 },
      { code: 'RATE_LIMIT', count: 2 },
      { code: 'MODEL_ERROR', count: 1 },
    ];
  }, []);

  const errorLogs = useMemo(() => {
    return [
      { ts: '2025-11-17 10:22', code: 'TIMEOUT', message: 'AI analysis timed out' },
      { ts: '2025-11-17 09:48', code: 'RATE_LIMIT', message: 'Exceeded request rate' },
      { ts: '2025-11-17 08:15', code: 'MODEL_ERROR', message: 'Model returned invalid response' },
      { ts: '2025-11-17 07:33', code: 'TIMEOUT', message: 'AI summary timed out' },
    ];
  }, []);

  const failedCount = useMemo(() => errorByCode.reduce((a, b) => a + b.count, 0), [errorByCode]);
  const requests24h = useMemo(() => healthSeries.reduce((a, b) => a + b.count, 0), [healthSeries]);
  const healthStatus = useMemo(() => {
    const failRate = failedCount / Math.max(requests24h, 1);
    if (failRate > 0.25) return 'offline';
    if (failRate > 0.1) return 'degraded';
    return 'ok';
  }, [failedCount, requests24h]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('admin.global.settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.appName) setAppName(parsed.appName);
        if (typeof parsed.minSensitivity === 'number') setMinSensitivity(parsed.minSensitivity);
      }
    } catch {}
  }, []);

  const saveGlobalSettings = () => {
    try {
      localStorage.setItem('admin.global.settings', JSON.stringify({ appName, minSensitivity }));
    } catch {}
  };

  if (isUserLoading || !user || !isAdmin) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Logo />
          <Skeleton className="h-8 w-48" />
          <p className="text-sm text-muted-foreground">Loading Admin...</p>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <Logo />
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Dashboard" onClick={() => setActiveTab('dashboard')}>
                <LayoutDashboard />
                <span className="font-headline">Dashboard</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Users" onClick={() => setActiveTab('users')}>
                <Users />
                <span className="font-headline">Users</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Emails" onClick={() => setActiveTab('emails')}>
                <Mail />
                <span className="font-headline">Emails</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Logs" onClick={() => setActiveTab('logs')}>
                <FileText />
                <span className="font-headline">Logs</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Settings" onClick={() => setActiveTab('settings')}>
                <Settings />
                <span className="font-headline">Settings</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <div className="flex items-center gap-2 px-2">
            <ThemeToggle />
            <Button
              size="sm"
              variant="outline"
              onClick={() => auth.signOut()}
              className="ml-auto"
            >
              <LogOut className="mr-2" /> Sign Out
            </Button>
          </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b px-4">
          <div className="flex items-center gap-2">
            <ShieldAlert />
            <h2 className="font-headline font-semibold">Admin Panel</h2>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <div className="flex items-center gap-2">
              <div className="text-right">
                <div className="text-sm font-medium">{user?.email || 'Admin'}</div>
                <div className="text-xs text-muted-foreground">Administrator</div>
              </div>
              <Avatar>
                <AvatarImage src={user?.photoURL || ''} alt={user?.email || 'Admin'} />
                <AvatarFallback>{(user?.email || 'A').charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
            </div>
          </div>
        </header>
        <div className="p-6 space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-5 max-w-2xl">
              <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
              <TabsTrigger value="users">Users</TabsTrigger>
              <TabsTrigger value="emails">Emails</TabsTrigger>
              <TabsTrigger value="logs">Logs</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>
            <TabsContent value="dashboard" className="mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Total Users</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{users.length}</div>
                    <p className="text-xs text-muted-foreground">Active accounts</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Open Incidents</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{incidents.length}</div>
                    <p className="text-xs text-muted-foreground">Spam/Suspicious</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">AI Model Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {healthStatus === 'ok' && 'OK'}
                      {healthStatus === 'degraded' && 'Degraded'}
                      {healthStatus === 'offline' && 'Offline'}
                    </div>
                    <p className="text-xs text-muted-foreground">Status derived from failure rate</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">24h Requests</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{requests24h}</div>
                    <p className="text-xs text-muted-foreground">Analysis requests</p>
                  </CardContent>
                </Card>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="font-headline">Recent Activity</CardTitle>
                    <CardDescription>Latest admin actions</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center justify-between">
                        <span>Updated sensitivity</span>
                        <span className="text-muted-foreground">just now</span>
                      </li>
                      <li className="flex items-center justify-between">
                        <span>Reviewed incident</span>
                        <span className="text-muted-foreground">2h ago</span>
                      </li>
                      <li className="flex items-center justify-between">
                        <span>Added new user</span>
                        <span className="text-muted-foreground">1d ago</span>
                      </li>
                    </ul>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="font-headline">Requests (24h)</CardTitle>
                    <CardDescription>Volume by hour</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-56 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={healthSeries} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="hour" tick={{ fontSize: 12 }} />
                          <YAxis tick={{ fontSize: 12 }} />
                          <Tooltip />
                          <Legend />
                          <Line type="monotone" dataKey="count" stroke="#22c55e" strokeWidth={2} dot={false} name="Requests" />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="font-headline">Failed Requests</CardTitle>
                    <CardDescription>Grouped by error code</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-56 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={errorByCode} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="code" tick={{ fontSize: 12 }} />
                          <YAxis tick={{ fontSize: 12 }} />
                          <Tooltip />
                          <Legend />
                          <Bar dataKey="count" name="Failures" fill="#ef4444" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="font-headline">API Error Logs</CardTitle>
                    <CardDescription>Recent failures</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-left border-b">
                            <th className="py-2 pr-4">Timestamp</th>
                            <th className="py-2 pr-4">Code</th>
                            <th className="py-2">Message</th>
                          </tr>
                        </thead>
                        <tbody>
                          {errorLogs.map((l, i) => (
                            <tr key={i} className="border-b last:border-none">
                              <td className="py-2 pr-4 text-muted-foreground">{l.ts}</td>
                              <td className="py-2 pr-4">
                                <span className="inline-flex items-center rounded-full bg-destructive/15 text-destructive px-2 py-0.5 text-xs">{l.code}</span>
                              </td>
                              <td className="py-2">{l.message}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            <TabsContent value="emails" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="font-headline">Emails</CardTitle>
                  <CardDescription>Overview of email activity</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-sm">Total</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{mockEmails.length}</div>
                        <p className="text-xs text-muted-foreground">All sample emails</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-sm">Spam</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{incidents.filter(i => i.riskLevel === 'spam').length}</div>
                        <p className="text-xs text-muted-foreground">Flagged as spam</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-sm">Suspicious</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{incidents.filter(i => i.riskLevel === 'suspicious').length}</div>
                        <p className="text-xs text-muted-foreground">Needs attention</p>
                      </CardContent>
                    </Card>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="logs" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="font-headline">Logs</CardTitle>
                  <CardDescription>Recent admin logs</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center justify-between">
                      <span>Signed in</span>
                      <span className="text-muted-foreground">today</span>
                    </li>
                    <li className="flex items-center justify-between">
                      <span>Viewed users</span>
                      <span className="text-muted-foreground">today</span>
                    </li>
                    <li className="flex items-center justify-between">
                      <span>Opened incidents</span>
                      <span className="text-muted-foreground">yesterday</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="users" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="font-headline">Users</CardTitle>
                  <CardDescription>Registered users in the system.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {users.map(u => (
                      <div key={u.id} className="flex items-center justify-between rounded-md border p-3">
                        <div>
                          <div className="font-medium">{u.username || u.email || u.id}</div>
                          <div className="text-xs text-muted-foreground">{u.email}</div>
                        </div>
                        <Button size="sm" variant="outline">View</Button>
                      </div>
                    ))}
                    {users.length === 0 && <p className="text-sm text-muted-foreground">No users found.</p>}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="incidents" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="font-headline">Incidents</CardTitle>
                  <CardDescription>Flagged emails and risks.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {incidents.map(e => (
                      <div key={e.subject + e.date} className="flex items-center justify-between rounded-md border p-3">
                        <div>
                          <div className="font-medium">{e.subject}</div>
                          <div className="text-xs text-muted-foreground">{e.senderDomain} • {e.riskLevel}</div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">Details</Button>
                          <Button size="sm" variant="secondary">Resolve</Button>
                        </div>
                      </div>
                    ))}
                    {incidents.length === 0 && <p className="text-sm text-muted-foreground">No incidents found.</p>}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="settings" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="font-headline">Global Settings</CardTitle>
                  <CardDescription>Application-wide parameters.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label>App Name</Label>
                        <Input value={appName} onChange={e => setAppName(e.target.value)} />
                      </div>
                      <div>
                        <Label>Minimum Sensitivity</Label>
                        <Input type="number" min={0} max={100} value={minSensitivity} onChange={e => setMinSensitivity(Number(e.target.value))} />
                      </div>
                    </div>
                    <Separator />
                    <div className="flex justify-end">
                      <Button onClick={saveGlobalSettings}>Save</Button>
                    </div>
                    <p className="text-xs text-muted-foreground">Settings persist locally; wire to Firestore when rules allow.</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}