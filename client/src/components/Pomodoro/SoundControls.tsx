import { CloudRain, Flame, Wind, Droplets, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SoundControlsProps {
  activeSound: string | null;
  onSoundToggle: (sound: "rain" | "fire" | "wind" | "water") => void;
  volume: number;
  onVolumeToggle: () => void;
}

export function SoundControls({
  activeSound,
  onSoundToggle,
  volume,
  onVolumeToggle,
}: SoundControlsProps) {
  return (
    <div className="flex items-center gap-2 self-center lg:self-end">
      {(["rain", "fire", "wind", "water"] as const).map((sound) => {
        const Icon = sound === "rain" ? CloudRain : sound === "fire" ? Flame : sound === "wind" ? Wind : Droplets;
        return (
          <Button
            key={sound}
            variant="ghost"
            size="icon"
            onClick={() => onSoundToggle(sound)}
            className={cn(
              "h-10 w-10 rounded-xl transition-all",
              activeSound === sound ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-muted-foreground hover:bg-primary/10"
            )}
            title={`Focus soundtrack: ${sound}`}
          >
            <Icon className="h-5 w-5" />
          </Button>
        );
      })}
      <div className="w-px h-6 bg-border mx-1" />
      <Button
        variant="ghost"
        size="icon"
        onClick={onVolumeToggle}
        className="h-10 w-10 rounded-xl text-muted-foreground hover:bg-primary/10"
      >
        {volume === 0 ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
      </Button>
    </div>
  );
}
