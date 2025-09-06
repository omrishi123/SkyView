"use client";

import { useState } from "react";
import { Search, MapPin, Star, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Location } from "@/types/weather";
import { ThemeToggle } from "@/components/ThemeToggle";

interface HeaderProps {
  onSearch: (query: string) => void;
  onGeolocate: () => void;
  savedLocations: Location[];
  onSelectSaved: (location: Location) => void;
}

const Header = ({
  onSearch,
  onGeolocate,
  savedLocations,
  onSelectSaved,
}: HeaderProps) => {
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery);
    setSearchQuery("");
  };

  return (
    <header className="flex flex-col sm:flex-row items-center justify-between gap-4">
      <h1 className="text-2xl sm:text-3xl font-bold font-headline text-primary-foreground/80">
        SkyView
      </h1>
      <div className="w-full sm:w-auto flex items-center gap-2">
        <form
          onSubmit={handleSearchSubmit}
          className="flex-grow flex items-center gap-2"
        >
          <Input
            type="text"
            placeholder="Search city..."
            className="flex-grow bg-card/80 text-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Button
            type="submit"
            size="icon"
            variant="outline"
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
          </Button>
        </form>
        <Button
          size="icon"
          variant="outline"
          onClick={onGeolocate}
          aria-label="Use my location"
        >
          <MapPin className="w-4 h-4" />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="icon" variant="outline" aria-label="Saved locations">
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Saved Locations</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {savedLocations.length > 0 ? (
              savedLocations.map((loc) => (
                <DropdownMenuItem
                  key={`${loc.city}-${loc.country}`}
                  onClick={() => onSelectSaved(loc)}
                >
                  <Star className="mr-2 h-4 w-4 text-accent fill-accent" />
                  <span>
                    {loc.city}
                    {loc.country ? `, ${loc.country}` : ""}
                  </span>
                </DropdownMenuItem>
              ))
            ) : (
              <DropdownMenuItem disabled>No saved locations</DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
        <ThemeToggle />
      </div>
    </header>
  );
};

export default Header;
