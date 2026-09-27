"use client";

import { useMemo } from "react";
import { SearchBar as SearchBarComponent } from "@/components/search-bar";
import { MediaCard } from "@/components/media-card";
import { FilterButtons } from "@/components/filter-buttons";

interface SearchResultsProps {
  query: string;
  field: string;
  tag?: string;
  results: any;
}

export default function SearchResults({ query, field, tag, results }: SearchResultsProps) {
  const MUSIC_FIELDS = [
    { value: "", label: "All fields" },
    { value: "album", label: "Album" },
    { value: "artist", label: "Artist" },
    { value: "track", label: "Track" },
  ] as const;

  const fields = MUSIC_FIELDS;
  const activeField = field || "all";

  const displayQuery = tag ? `Genre: ${tag}` : query || "";

  const handleResults = (data: any) => {
    const combined = [...(data.music || []), ...(data.artists || []), ...(data.tracks || [])];
    return combined.sort((a: any, b: any) => (b.popularity || 0) - (a.popularity || 0));
  };

  const processedResults = useMemo(() => handleResults(results), [results]);

const total = processedResults.length;

const getIcon = (type: string) => {
  switch (type) {
    case "music": return "music";
    case "artist": return "artist";
    case "track": return "track";
    default: return "music";
  }
};

const getIdPrefix = (type: string) => {
  switch (type) {
    case "music": return "m";
    case "artist": return "a";
    case "track": return "t";
    default: return "m";
  }
};

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold">
          Results for "{displayQuery}" (Music)
        </h1>
        <div className="max-w-md flex-1">
          <SearchBarComponent initialValue={query} />
        </div>
      </div>

      {processedResults.length === 0 ? (
        <p className="text-muted-foreground">No results found. Try a different search or field.</p>
      ) : (
        <>
          <FilterButtons fields={fields} activeField={activeField} query={query} category="music" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {processedResults.map((item: any) => {
              const type = item.type || "music";
              return (
                <MediaCard key={`${getIdPrefix(type)}-${item.id}`} {...item} icon={getIcon(type)} />
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}