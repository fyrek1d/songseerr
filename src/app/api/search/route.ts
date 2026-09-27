import { NextRequest, NextResponse } from "next/server";
import { unifiedSearch, searchMusicBrainz, searchMusicBrainzByTag, searchMusicBrainzArtists, searchMusicBrainzTracks } from "@/lib/search";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q");
  const category = request.nextUrl.searchParams.get("category") as "music" | null;
  const field = request.nextUrl.searchParams.get("field");
  const tag = request.nextUrl.searchParams.get("tag");

  try {
    if (category === "music") {
      let music: any[] = [];
      let artists: any[] = [];
      let tracks: any[] = [];
      
      if (field === "artist") {
        if (query) artists = await searchMusicBrainzArtists(query);
      } else if (field === "album") {
        music = tag ? await searchMusicBrainzByTag(tag) : (query ? await searchMusicBrainz(query) : []);
      } else if (field === "track") {
        if (query) tracks = await searchMusicBrainzTracks(query);
      } else {
        // MusicBrainz rate-limits to ~1 req/sec: serialize the three lookups
        music = tag ? await searchMusicBrainzByTag(tag) : (query ? await searchMusicBrainz(query) : []);
        if (query) artists = await searchMusicBrainzArtists(query);
        if (query) tracks = await searchMusicBrainzTracks(query);
      }
      return NextResponse.json({
        music,
        artists,
        tracks,
        status: "success",
        timestamp: new Date().toISOString(),
      });
    }

    if (!query) {
      return NextResponse.json({
        music: [],
        artists: [],
        tracks: [],
        status: "no_query",
      });
    }
    
    const results = await unifiedSearch(query);
    return NextResponse.json({
      ...results,
      status: "success",
      timestamp: new Date().toISOString(),
    });
  } catch (e) {
    return NextResponse.json({
      error: "Search failed",
      status: "error",
      timestamp: new Date().toISOString(),
    }, { status: 500 });
  }
}