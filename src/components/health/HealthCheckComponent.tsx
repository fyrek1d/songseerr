"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type HealthCheck = {
  type: "indexer" | "downloadClient" | "downloadPaths" | "outputPaths" | "libraryPlatform" | "hardcover";
  status: "healthy" | "unhealthy";
  message: string;
  timestamp: string;
};

const STATUS_FLAGS: Record<string, React.ReactNode> = {
  healthy: <CheckCircle2 className="h-4 w-4" />,
  unhealthy: <XCircle className="h-4 w-4" />,
};

const STATUS_CLASSES = {
  healthy: "text-green-600",
  unhealthy: "text-red-600",
};

export const useHealthChecks = () => {
  const [checks, setChecks] = useState<HealthCheck[]>([]);
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    const fetchChecks = async () => {
      setIsChecking(true);
      try {
        const res = await fetch("/api/health");
        const data = await res.json();
        setChecks(data as HealthCheck[]);
      } catch (error) {
        console.error("Failed to fetch health checks:", error);
      } finally {
        setIsChecking(false);
      }
    };

    fetchChecks();
    const interval = setInterval(fetchChecks, 60000);
    return () => clearInterval(interval);
  }, []);

  const runCheck = async (checkType: string) => {
    setIsChecking(true);
    try {
      await fetch("/api/health/run-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: checkType }),
      });
      const res = await fetch("/api/health");
      const data = await res.json();
      setChecks(data as HealthCheck[]);
    } catch (error) {
      console.error("Failed to run check:", error);
    } finally {
      setIsChecking(false);
    }
  };

  return { checks, isChecking, runCheck };
};

export const HealthCheckStatus = ({
  check,
}: {
  check: HealthCheck;
}) => {
  const statusClass = STATUS_CLASSES[check.status] || "text-muted-foreground";
  const flag = STATUS_FLAGS[check.status];
  return (
    <div className="flex items-center gap-2">
      <span className={statusClass}>
        {flag}
      </span>
      <span className="text-sm">{check.message}</span>
      <span className="text-xs text-muted-foreground">{check.timestamp}</span>
    </div>
  );
};

export const HealthCheckCard = ({
  title,
  checks,
  onRunCheck,
}: {
  title: string;
  checks: HealthCheck[];
  onRunCheck?: (type: string) => void;
}) => {
  return (
    <Card className="border-border bg-card">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-lg font-semibold">{title}</CardTitle>
        {onRunCheck && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onRunCheck("all")}
            className="text-xs px-2 py-1">
            Run check
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {checks.map((check, index) => (
          <div key={index} className="flex items-center gap-2 py-1">
            <span className={STATUS_CLASSES[check.status] || "text-muted-foreground"}>
              {STATUS_FLAGS[check.status]}
            </span>
            <span className="text-sm">{check.message}</span>
            <span className="text-xs text-muted-foreground">{check.timestamp}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};