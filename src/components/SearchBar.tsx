import { useState } from "react";
import { MapPin, Calendar as CalendarIcon, Clock, Users, Check } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format, isToday, isTomorrow } from "date-fns";
import { cities } from "@/data/mockData";

const TIMES = [
  "9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
  "12:00 PM", "12:30 PM", "1:00 PM", "1:30 PM", "2:00 PM", "2:30 PM",
  "3:00 PM", "3:30 PM", "4:00 PM", "4:30 PM", "5:00 PM", "5:30 PM",
  "6:00 PM", "6:30 PM", "7:00 PM", "7:30 PM", "8:00 PM", "8:30 PM",
  "9:00 PM", "9:30 PM", "10:00 PM", "10:30 PM", "11:00 PM", "11:30 PM",
  "12:00 AM",
];

// Compact label: "7:00 – 9:00 PM" when both share AM/PM, else "11:30 AM – 1:00 PM"
function formatTimeRange(start: string, end: string) {
  if (start === end) return start;
  const [, sAP] = start.split(" ");
  const [, eAP] = end.split(" ");
  if (sAP === eAP) return `${start.replace(" " + sAP, "")} – ${end}`;
  return `${start} – ${end}`;
}

const PARTY_SIZES = [1, 2, 3, 4, 5, 6, 7, 8, 10, 12];

function formatDateLabel(d: Date) {
  if (isToday(d)) return "Tonight";
  if (isTomorrow(d)) return "Tomorrow";
  return format(d, "MMM d");
}

export type SearchFilters = {
  city: string;
  date: Date;
  startTime: string;
  endTime: string;
  party: number;
};

export default function SearchBar({ onSearch }: { onSearch?: (f: SearchFilters) => void }) {
  const [city, setCity] = useState("New York");
  const [date, setDate] = useState<Date>(new Date());
  const [startTime, setStartTime] = useState("7:00 PM");
  const [endTime, setEndTime] = useState("9:00 PM");
  const [party, setParty] = useState(2);

  const startIdx = TIMES.indexOf(startTime);
  const endIdx = TIMES.indexOf(endTime);

  const handlePickTime = (t: string) => {
    const idx = TIMES.indexOf(t);
    // If no valid range yet, or both endpoints set → start a new range
    if (startIdx === -1 || endIdx === -1 || (startIdx !== -1 && endIdx !== -1 && startIdx !== endIdx)) {
      setStartTime(t);
      setEndTime(t);
      return;
    }
    // One endpoint set (start === end). Extend the range.
    if (idx < startIdx) setStartTime(t);
    else setEndTime(t);
  };

  const [openCity, setOpenCity] = useState(false);
  const [openDate, setOpenDate] = useState(false);
  const [openTime, setOpenTime] = useState(false);
  const [openParty, setOpenParty] = useState(false);

  return (
    <div className="bg-card border border-border rounded-md overflow-hidden">
      {/* City row */}
      <Popover open={openCity} onOpenChange={setOpenCity}>
        <PopoverTrigger asChild>
          <button className="w-full flex items-center gap-3 px-4 py-3.5 border-b border-border hover:bg-accent transition-colors">
            <MapPin className="h-4 w-4 text-primary shrink-0" />
            <span className="text-sm font-medium">{city}</span>
            <span className="ml-auto text-xs text-muted-foreground">Change</span>
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-56 p-1 bg-card border-border" align="start">
          {cities.map((c) => (
            <button
              key={c}
              onClick={() => { setCity(c); setOpenCity(false); }}
              className="w-full flex items-center justify-between px-3 py-2 text-sm rounded hover:bg-accent text-left"
            >
              {c}
              {c === city && <Check className="h-4 w-4 text-primary" />}
            </button>
          ))}
        </PopoverContent>
      </Popover>

      <div className="grid grid-cols-3 divide-x divide-border">
        {/* Date */}
        <Popover open={openDate} onOpenChange={setOpenDate}>
          <PopoverTrigger asChild>
            <button className="flex flex-col items-center gap-1 py-3 px-2 text-xs hover:bg-accent transition-colors">
              <CalendarIcon className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium truncate">{formatDateLabel(date)}</span>
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 bg-card border-border" align="center">
            <Calendar
              mode="single"
              selected={date}
              onSelect={(d) => { if (d) { setDate(d); setOpenDate(false); } }}
              disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0))}
              initialFocus
              className={cn("p-3 pointer-events-auto")}
            />
          </PopoverContent>
        </Popover>

        {/* Time range */}
        <Popover open={openTime} onOpenChange={setOpenTime}>
          <PopoverTrigger asChild>
            <button className="flex flex-col items-center gap-1 py-3 px-2 text-xs hover:bg-accent transition-colors">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium whitespace-nowrap">{formatTimeRange(startTime, endTime)}</span>
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-56 p-2 bg-card border-border" align="center">
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground px-1 pb-1.5">
              {startTime === endTime ? "Pick end time" : "Tap to set range"}
            </p>
            <div className="max-h-64 overflow-y-auto">
              {TIMES.map((t) => {
                const idx = TIMES.indexOf(t);
                const inRange = idx >= startIdx && idx <= endIdx && startIdx !== -1;
                const isEdge = t === startTime || t === endTime;
                return (
                  <button
                    key={t}
                    onClick={() => handlePickTime(t)}
                    className={cn(
                      "w-full flex items-center justify-between px-3 py-2 text-sm rounded text-left transition-colors",
                      isEdge
                        ? "bg-primary text-primary-foreground"
                        : inRange
                        ? "bg-primary/15 text-foreground"
                        : "hover:bg-accent"
                    )}
                  >
                    {t}
                    {t === startTime && <span className="text-[10px] uppercase tracking-widest">Start</span>}
                    {t === endTime && t !== startTime && <span className="text-[10px] uppercase tracking-widest">End</span>}
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => setOpenTime(false)}
              className="w-full mt-2 py-2 text-xs uppercase tracking-widest bg-foreground text-background rounded"
            >
              Done
            </button>
          </PopoverContent>
        </Popover>

        {/* Party */}
        <Popover open={openParty} onOpenChange={setOpenParty}>
          <PopoverTrigger asChild>
            <button className="flex flex-col items-center gap-1 py-3 px-2 text-xs hover:bg-accent transition-colors">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">{party} {party === 1 ? "person" : "people"}</span>
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-48 p-1 bg-card border-border max-h-72 overflow-y-auto" align="end">
            {PARTY_SIZES.map((n) => (
              <button
                key={n}
                onClick={() => { setParty(n); setOpenParty(false); }}
                className="w-full flex items-center justify-between px-3 py-2 text-sm rounded hover:bg-accent text-left"
              >
                {n} {n === 1 ? "person" : "people"}
                {n === party && <Check className="h-4 w-4 text-primary" />}
              </button>
            ))}
          </PopoverContent>
        </Popover>
      </div>

      <button
        onClick={() => onSearch?.({ city, date, startTime, endTime, party })}
        className="w-full bg-primary text-primary-foreground py-3.5 text-sm font-semibold uppercase tracking-widest hover:bg-primary/90 transition-colors"
      >
        Let's go
      </button>
    </div>
  );
}
