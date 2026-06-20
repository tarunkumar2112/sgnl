import { useState, useRef, useCallback, useEffect } from "react";
import { format } from "date-fns";
import { CalendarIcon, Phone, Mic, MicOff, Sparkles, Send, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ComplianceFooter } from "@/components/ComplianceFooter";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { advisors } from "@/data/mockData";
import { useActivity, type TimelineEntry, type FollowUpTask } from "@/contexts/ActivityContext";
import { supabase } from "@/integrations/supabase/client";
import { sendEmail } from "@/lib/email";
import { toast } from "sonner";

type AISummary = {
  summary_bullets: string[];
  email_subject: string;
  email_body: string;
};

export function QuickLogModal() {
  const { quickLogOpen, setQuickLogOpen, addEntry, addTask } = useActivity();
  const [advisorId, setAdvisorId] = useState("");
  const [note, setNote] = useState("");
  const [followUpDate, setFollowUpDate] = useState<Date>();
  const [entryType, setEntryType] = useState<"call" | "meeting">("call");

  // Voice recording state (MediaRecorder + ElevenLabs)
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // AI summarization state
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [aiSummary, setAiSummary] = useState<AISummary | null>(null);
  const [showSummary, setShowSummary] = useState(true);

  // Email compose state
  const [showEmailCompose, setShowEmailCompose] = useState(false);
  const [emailTo, setEmailTo] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [isSending, setIsSending] = useState(false);

  const selectedAdvisor = advisors.find(a => a.id === advisorId);

  // Update email recipient when advisor changes
  useEffect(() => {
    if (selectedAdvisor) {
      setEmailTo(selectedAdvisor.email || "");
    }
  }, [selectedAdvisor]);

  const toggleRecording = useCallback(async () => {
    if (isRecording) {
      // Stop recording
      mediaRecorderRef.current?.stop();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
        setIsRecording(false);

        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        if (audioBlob.size < 100) {
          toast.error("Recording too short");
          return;
        }

        // Send to ElevenLabs for transcription
        setIsTranscribing(true);
        try {
          // Convert blob to base64
          const arrayBuffer = await audioBlob.arrayBuffer();
          const bytes = new Uint8Array(arrayBuffer);
          let binary = "";
          for (let i = 0; i < bytes.length; i++) {
            binary += String.fromCharCode(bytes[i]);
          }
          const base64Audio = btoa(binary);

          const { data, error } = await supabase.functions.invoke("transcribe-audio", {
            body: { audio: base64Audio, mimeType: "audio/webm" },
          });

          if (error) throw new Error(error.message);
          if (!data?.success) throw new Error(data?.error || "Transcription failed");

          if (data.text) {
            setNote(prev => prev ? prev + " " + data.text : data.text);
            toast.success("Transcription complete");
          } else {
            toast.info("No speech detected");
          }
        } catch (err: any) {
          console.error("Transcription error:", err);
          toast.error(err.message || "Failed to transcribe audio");
        } finally {
          setIsTranscribing(false);
        }
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
      toast.success("Recording... Speak now");
    } catch (err: any) {
      console.error("Mic access error:", err);
      toast.error("Could not access microphone");
    }
  }, [isRecording]);

  const handleSummarize = async () => {
    if (!selectedAdvisor || !note.trim()) return;

    setIsSummarizing(true);
    try {
      const { data, error } = await supabase.functions.invoke("summarize-meeting", {
        body: {
          notes: note.trim(),
          advisorName: selectedAdvisor.name,
          firmName: selectedAdvisor.firmName,
        },
      });

      if (error) throw new Error(error.message);
      if (!data?.success) throw new Error(data?.error || "Summarization failed");

      const summary: AISummary = {
        summary_bullets: data.summary_bullets,
        email_subject: data.email_subject,
        email_body: data.email_body,
      };

      setAiSummary(summary);
      setShowSummary(true);
      setEmailSubject(summary.email_subject);
      setEmailBody(summary.email_body);
      toast.success("AI summary generated");
    } catch (err: any) {
      console.error("Summarization error:", err);
      toast.error(err.message || "Failed to summarize meeting");
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleSendEmail = async () => {
    if (!emailTo || !emailSubject || !emailBody) {
      toast.error("Please fill in all email fields");
      return;
    }

    setIsSending(true);
    try {
      await sendEmail({
        to: emailTo,
        subject: emailSubject,
        text: emailBody,
        html: emailBody.replace(/\n/g, "<br>"),
      });

      if (selectedAdvisor) {
        const emailEntry: TimelineEntry = {
          type: "email",
          content: `Follow-up email sent: ${emailSubject}`,
          date: new Date().toISOString().split("T")[0],
          user: "You",
          advisorId: selectedAdvisor.id,
          advisorName: selectedAdvisor.name,
          firmId: selectedAdvisor.firmId,
        };
        addEntry(emailEntry);

        // Persist to historical_context so Ask SGNL can find it
        await supabase.from("historical_context").insert({
          entry_type: "email",
          source: "quick_log",
          subject: emailSubject,
          body: emailBody,
          recipient_name: selectedAdvisor.name,
          recipient_email: emailTo,
        });
      }

      toast.success("Follow-up email sent successfully");
      setShowEmailCompose(false);
    } catch (err: any) {
      console.error("Email send error:", err);
      toast.error(err.message || "Failed to send email");
    } finally {
      setIsSending(false);
    }
  };

  const handleSave = async () => {
    if (!selectedAdvisor || !note.trim()) return;

    const entry: TimelineEntry = {
      type: entryType,
      content: note.trim(),
      date: new Date().toISOString().split("T")[0],
      user: "You",
      advisorId: selectedAdvisor.id,
      advisorName: selectedAdvisor.name,
      firmId: selectedAdvisor.firmId,
      summary: aiSummary ? aiSummary.summary_bullets.join(" • ") : undefined,
    };
    addEntry(entry);

    // Persist to historical_context so Ask SGNL can answer "last contact" questions
    let savedToHistory = false;
    try {
      const { error } = await supabase.from("historical_context").insert({
        entry_type: entryType,
        source: "quick_log",
        subject: `${entryType === "meeting" ? "Meeting" : "Call"} with ${selectedAdvisor.name}`,
        body: aiSummary ? `${aiSummary.summary_bullets.join("\n• ")}\n\n---\n${note.trim()}` : note.trim(),
        recipient_name: selectedAdvisor.name,
        recipient_email: selectedAdvisor.email || null,
      });
      if (error) throw error;
      savedToHistory = true;
    } catch (err: any) {
      console.error("Failed to persist historical_context:", err);
      toast.error("Saved locally, but failed to save to history", {
        description: err?.message || "Ask SGNL won't see this entry.",
      });
    }

    if (followUpDate) {
      const task: FollowUpTask = {
        id: `t-${Date.now()}`,
        advisorId: selectedAdvisor.id,
        advisorName: selectedAdvisor.name,
        firmName: selectedAdvisor.firmName,
        note: `Follow up: ${note.trim()}`,
        dueDate: format(followUpDate, "yyyy-MM-dd"),
        done: false,
        createdAt: new Date().toISOString().split("T")[0],
      };
      addTask(task);
    }

    resetForm();
    setQuickLogOpen(false);
    if (savedToHistory) {
      toast.success(`${entryType === "meeting" ? "Meeting" : "Call"} logged & saved to history ✓`, {
        description: `Ask SGNL can now answer "last contact with ${selectedAdvisor.name}".`,
        duration: 5000,
      });
    }
  };

  const resetForm = () => {
    setAdvisorId("");
    setNote("");
    setFollowUpDate(undefined);
    setEntryType("call");
    setAiSummary(null);
    setShowEmailCompose(false);
    setEmailSubject("");
    setEmailBody("");
    setEmailTo("");
    setIsRecording(false);
    setIsTranscribing(false);
    mediaRecorderRef.current?.stop();
  };

  return (
    <Dialog open={quickLogOpen} onOpenChange={(open) => { if (!open) resetForm(); setQuickLogOpen(open); }}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto mx-2">
        <DialogHeader>
          <DialogTitle className="text-sm font-semibold flex items-center gap-2">
            <Phone className="h-4 w-4 text-primary" />
            Quick Log
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3 py-2">
          {/* Type toggle */}
          <Tabs value={entryType} onValueChange={(v) => setEntryType(v as "call" | "meeting")}>
            <TabsList className="w-full h-8">
              <TabsTrigger value="call" className="text-xs flex-1">Call</TabsTrigger>
              <TabsTrigger value="meeting" className="text-xs flex-1">Meeting</TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Advisor select */}
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Advisor</label>
            <Select value={advisorId} onValueChange={setAdvisorId}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue placeholder="Select advisor..." />
              </SelectTrigger>
              <SelectContent>
                {advisors.map(a => (
                  <SelectItem key={a.id} value={a.id} className="text-xs">
                    <span>{a.name}</span>
                    <span className="text-muted-foreground ml-1">— {a.firmName}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Notes with voice toggle */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-muted-foreground">
                {entryType === "meeting" ? "Meeting Notes" : "Call Notes"}
              </label>
              <Button
                type="button"
                variant={isRecording ? "destructive" : "outline"}
                size="sm"
                className="h-6 text-[10px] gap-1 px-2"
                onClick={toggleRecording}
                disabled={isTranscribing}
              >
                {isRecording ? <MicOff className="h-3 w-3" /> : <Mic className="h-3 w-3" />}
                {isRecording ? "Stop" : isTranscribing ? "Transcribing..." : "Voice"}
              </Button>
            </div>
            <Textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder={isRecording ? "Recording... speak now" : isTranscribing ? "Transcribing with ElevenLabs..." : "What was discussed?"}
              className={cn(
                "text-xs min-h-[70px] resize-none",
                isRecording && "border-destructive ring-1 ring-destructive/30",
                isTranscribing && "border-primary ring-1 ring-primary/30"
              )}
            />
            <ComplianceFooter />
            {isTranscribing && (
              <div className="flex items-center gap-1.5 mt-1">
                <Loader2 className="h-3 w-3 animate-spin text-primary" />
                <span className="text-[10px] text-muted-foreground">Transcribing with ElevenLabs...</span>
              </div>
            )}
          </div>

          {/* Follow-up date */}
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Follow-up Date</label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full h-8 justify-start text-left text-xs font-normal",
                    !followUpDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="h-3.5 w-3.5 mr-2" />
                  {followUpDate ? format(followUpDate, "PPP") : "Pick a follow-up date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={followUpDate}
                  onSelect={setFollowUpDate}
                  disabled={(date) => date < new Date()}
                  initialFocus
                  className={cn("p-3 pointer-events-auto")}
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* AI Summarize button */}
          {note.trim().length > 20 && advisorId && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full h-8 text-xs gap-1.5 border-primary/30 text-primary hover:bg-primary/5"
              onClick={handleSummarize}
              disabled={isSummarizing}
            >
              {isSummarizing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              {isSummarizing ? "Summarizing..." : "Summarize with AI"}
            </Button>
          )}

          {/* AI Summary panel */}
          {aiSummary && (
            <div className="rounded-md border border-primary/20 bg-primary/5 p-3 space-y-2">
              <button
                type="button"
                className="flex items-center justify-between w-full text-xs font-medium text-primary"
                onClick={() => setShowSummary(!showSummary)}
              >
                <span className="flex items-center gap-1.5">
                  <Sparkles className="h-3 w-3" />
                  AI Summary
                </span>
                {showSummary ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
              </button>

              {showSummary && (
                <div className="space-y-2">
                  <ul className="space-y-1">
                    {aiSummary.summary_bullets.map((bullet, i) => (
                      <li key={i} className="text-[11px] text-foreground flex gap-1.5">
                        <span className="text-primary mt-0.5">•</span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex gap-2 pt-1">
                    <Button
                      type="button"
                      size="sm"
                      className="text-[10px] h-6 gap-1 flex-1"
                      onClick={() => setShowEmailCompose(true)}
                    >
                      <Send className="h-3 w-3" />
                      Edit & Send Follow-Up
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Email compose panel */}
          {showEmailCompose && aiSummary && (
            <div className="rounded-md border bg-card p-3 space-y-2">
              <label className="text-xs font-medium">Follow-Up Email</label>
              <div>
                <label className="text-[10px] text-muted-foreground">To</label>
                <Input
                  value={emailTo}
                  onChange={e => setEmailTo(e.target.value)}
                  className="h-7 text-xs"
                  placeholder="recipient@example.com"
                />
              </div>
              <div>
                <label className="text-[10px] text-muted-foreground">Subject</label>
                <Input
                  value={emailSubject}
                  onChange={e => setEmailSubject(e.target.value)}
                  className="h-7 text-xs"
                />
              </div>
              <div>
                <label className="text-[10px] text-muted-foreground">Body</label>
                <Textarea
                  value={emailBody}
                  onChange={e => setEmailBody(e.target.value)}
                  className="text-xs min-h-[100px] resize-none"
                />
                <ComplianceFooter />
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="text-[10px] h-7 flex-1"
                  onClick={() => setShowEmailCompose(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="sm"
                  className="text-[10px] h-7 flex-1 gap-1"
                  onClick={handleSendEmail}
                  disabled={isSending}
                >
                  {isSending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
                  {isSending ? "Sending..." : "Send Email"}
                </Button>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" size="sm" className="text-xs h-8" onClick={() => { resetForm(); setQuickLogOpen(false); }}>
            Cancel
          </Button>
          <Button size="sm" className="text-xs h-8" onClick={handleSave} disabled={!advisorId || !note.trim()}>
            Log & Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
