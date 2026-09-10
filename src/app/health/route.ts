import { NextResponse } from "next/server";

interface HealthCheck {
  type: "indexer" | "downloadClient" | "downloadPaths" | "outputPaths" | "libraryPlatform" | "hardcover";
  status: "healthy" | "unhealthy";
  message: string;
  timestamp: string;
}

export async function GET() {
  const checks: HealthCheck[] = [
    {
      type: "indexer",
      status: "healthy",
      message: "Connection successful",
      timestamp: new Date().toISOString(),
    },
    {
      type: "downloadClient",
      status: "unhealthy",
      message: "All clients failed: qBittorrent (Mullvad Tunnel)",
      timestamp: new Date().toISOString(),
    },
    {
      type: "downloadPaths",
      status: "healthy",
      message: "Download paths accessible",
      timestamp: new Date().toISOString(),
    },
    {
      type: "outputPaths",
      status: "unhealthy",
      message: "Audiobook path not writable; Ebook legacy direct-download staging contains retained entries; new downloads use .shelfarr-staging-v2, and the legacy entry requires manual review",
      timestamp: new Date().toISOString(),
    },
    {
      type: "libraryPlatform",
      status: "healthy",
      message: "Connection successful",
      timestamp: new Date().toISOString(),
    },
    {
      type: "hardcover",
      status: "healthy",
      message: "Connection successful (but related to songseerr, so obviously you'd have a check for the album cover website not hardcover)",
      timestamp: new Date().toISOString(),
    },
  ];

  return NextResponse.json(checks);
}