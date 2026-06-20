import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Play, Loader2, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const DEFAULT_URL = "https://www.youtube.com/watch?v=ZXsQAXx_ao0";
const SETTINGS_KEY = "inspiration_video_url";

function toEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtube.com") && u.searchParams.get("v")) {
      return `https://www.youtube.com/embed/${u.searchParams.get("v")}?autoplay=1`;
    }
    if (u.hostname === "youtu.be") {
      return `https://www.youtube.com/embed${u.pathname}?autoplay=1`;
    }
    if (u.hostname.includes("youtube.com") && u.pathname.includes("/embed/")) {
      return url + (url.includes("?") ? "&" : "?") + "autoplay=1";
    }
    const vimeoMatch = u.pathname.match(/^\/(\d+)/);
    if (u.hostname.includes("vimeo.com") && vimeoMatch) {
      return `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`;
    }
    if (u.hostname.includes("player.vimeo.com")) {
      return url;
    }
    return url;
  } catch {
    return null;
  }
}

function toThumbnail(url: string): string | null {
  try {
    const u = new URL(url);
    const videoId = u.hostname.includes("youtube.com")
      ? u.searchParams.get("v")
      : u.hostname === "youtu.be"
      ? u.pathname.slice(1)
      : null;
    if (videoId) return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
    return null;
  } catch {
    return null;
  }
}

export function InspirationVideo() {
  const [expanded, setExpanded] = useState(false);

  const { data: videoUrl, isLoading } = useQuery({
    queryKey: ["app-settings", SETTINGS_KEY],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("app_settings")
        .select("value")
        .eq("key", SETTINGS_KEY)
        .maybeSingle();
      if (error) throw error;
      return data?.value || DEFAULT_URL;
    },
  });

  const embedUrl = videoUrl ? toEmbedUrl(videoUrl) : null;
  const thumbnail = videoUrl ? toThumbnail(videoUrl) : null;

  if (isLoading) {
    return (
      <Card className="shadow-none border h-full flex items-center justify-center min-h-[100px]">
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      </Card>
    );
  }

  if (!embedUrl) {
    return (
      <Card className="shadow-none border h-full flex items-center justify-center min-h-[100px]">
        <p className="text-xs text-muted-foreground text-center px-4">No video configured.<br />Set one in Settings.</p>
      </Card>
    );
  }

  // Collapsed: square thumbnail card
  if (!expanded) {
    return (
      <Card
        className="shadow-none border h-full cursor-pointer group relative overflow-hidden hover:border-primary/40 transition-colors min-h-[100px]"
        onClick={() => setExpanded(true)}
      >
        {thumbnail ? (
          <img src={thumbnail} alt="Vibes" className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-primary/5" />
        )}
        <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-colors" />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white">
          <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30 group-hover:scale-110 transition-transform">
            <Play className="h-5 w-5 fill-white" />
          </div>
          <span className="text-xs font-medium tracking-wide">Vibes</span>
        </div>
      </Card>
    );
  }

  // Expanded: centered modal overlay
  return (
    <>
      <Card
        className="shadow-none border h-full cursor-pointer group relative overflow-hidden hover:border-primary/40 transition-colors min-h-[100px]"
        onClick={() => setExpanded(false)}
      >
        {thumbnail ? (
          <img src={thumbnail} alt="Vibes" className="absolute inset-0 w-full h-full object-cover opacity-50" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-primary/5" />
        )}
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute inset-0 flex items-center justify-center text-white">
          <span className="text-[10px] font-medium tracking-wide opacity-70">Playing…</span>
        </div>
      </Card>

      {/* Full-screen centered overlay */}
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in"
        onClick={() => setExpanded(false)}
      >
        <div
          className="relative w-[90vw] max-w-[900px] animate-scale-in"
          style={{ aspectRatio: "16/9" }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => setExpanded(false)}
            className="absolute -top-10 right-0 z-10 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
          <iframe
            src={embedUrl}
            className="w-full h-full rounded-xl shadow-2xl"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title="Vibes"
          />
        </div>
      </div>
    </>
  );
}
