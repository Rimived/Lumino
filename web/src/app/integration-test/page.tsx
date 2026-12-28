"use client";

import { useState, useEffect } from "react";
import { testBackendConnection, validateEnvironment } from "@/lib/connection";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, AlertCircle, RefreshCw } from "lucide-react";

export default function IntegrationTestPage() {
  const [connectionStatus, setConnectionStatus] = useState<{
    connected: boolean;
    status: number | null;
    message: string;
  } | null>(null);
  const [envValidation, setEnvValidation] = useState<{
    valid: boolean;
    issues: string[];
  } | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  useEffect(() => {
    setEnvValidation(validateEnvironment());
    runConnectionTest();
  }, []);

  const runConnectionTest = async () => {
    setIsTesting(true);
    try {
      const result = await testBackendConnection();
      setConnectionStatus(result);
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-serif font-bold text-foreground">Integration Test</h1>
            <p className="text-muted-foreground">Verify frontend-backend connectivity</p>
          </div>
          <Button
            onClick={runConnectionTest}
            disabled={isTesting}
            className="flex items-center gap-2"
          >
            {isTesting ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Retest
          </Button>
        </div>

        {/* Environment Validation */}
        <Card>
          <CardHeader>
            <CardTitle>Environment Configuration</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Environment Valid</span>
                <Badge
                  variant={envValidation?.valid ? "success" : "destructive"}
                  className="text-xs"
                >
                  {envValidation?.valid ? "Valid" : "Invalid"}
                </Badge>
              </div>
              {envValidation?.issues.length > 0 && (
                <ul className="text-sm text-muted-foreground space-y-1 pl-4">
                  {envValidation.issues.map((issue, i) => (
                    <li key={i}>{issue}</li>
                  ))}
                </ul>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Backend Connection */}
        <Card>
          <CardHeader>
            <CardTitle>Backend Connection</CardTitle>
          </CardHeader>
          <CardContent>
            {isTesting ? (
              <div className="flex flex-col items-center justify-center py-8">
                <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
                <p className="mt-2 text-sm text-muted-foreground">Testing connection...</p>
              </div>
            ) : connectionStatus ? (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Backend API Status
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {connectionStatus.message}
                  </p>
                </div>
                <Badge
                  variant={connectionStatus.connected ? "success" : "destructive"}
                  className="text-xs"
                >
                  {connectionStatus.connected ? "Connected" : "Disconnected"}
                </Badge>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No connection test results
              </div>
            )}
          </CardContent>
        </Card>

        {/* Test Credentials */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Test Credentials</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Use these credentials to test authentication against the backend:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg border border-border bg-muted">
                <p className="text-xs font-medium text-muted-foreground uppercase">
                  Customer
                </p>
                <p className="text-sm text-foreground">email: customer@lumina.com</p>
                <p className="text-sm text-foreground">password: password123</p>
              </div>
              <div className="p-4 rounded-lg border border-border bg-muted">
                <p className="text-xs font-medium text-muted-foreground uppercase">
                  Admin
                </p>
                <p className="text-sm text-foreground">email: admin@lumina.com</p>
                <p className="text-sm text-foreground">password: admin123</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Navigation */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Button
            asChild
            className="w-full"
            onClick={() => {}}
          >
            <a href="/shop">Browse Products</a>
          </Button>
          <Button
            asChild
            className="w-full variant='outline'"
            onClick={() => {}}
          >
            <a href="/login">Customer Login</a>
          </Button>
          <Button
            asChild
            className="w-full variant='outline'"
            onClick={() => {}}
          >
            <a href="/admin/login">Admin Login</a>
          </Button>
        </div>
      </div>
    </div>
  );
}
