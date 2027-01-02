"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Conversation } from "@elevenlabs/client";
import {
  LoaderCircle,
  Mic,
  MicOff,
  RotateCcw,
  Star,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import {
  getElevenLabsConversationToken,
  saveAiInterview,
} from "@/actions/ai-interview";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const experienceLevels = ["Entry-level", "Mid-level", "Senior", "Lead"];
const interviewFocuses = ["Technical", "Behavioral", "Balanced"];
const demoQuestions = [
  "Tell me about yourself and what interests you about this role.",
  "Tell me about a challenging project or problem you worked on. What did you do, and what was the result?",
  "How do you approach learning an unfamiliar tool or solving a problem you have not encountered before?",
  "Describe a time you received critical feedback. How did you respond?",
  "What would you aim to accomplish in your first few months in this role?",
];

const statusLabels = {
  ready: "Ready when you are",
  connecting: "Connecting to your interviewer...",
  active: "Interview in progress",
  processing: "Preparing your feedback...",
  complete: "Interview complete",
  error: "We couldn't finish your interview review",
};

export default function AIInterview() {
  const [role, setRole] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("Mid-level");
  const [focus, setFocus] = useState("Balanced");
  const [status, setStatus] = useState("ready");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [demoMode, setDemoMode] = useState(false);
  const [demoResponse, setDemoResponse] = useState("");
  const [demoQuestionIndex, setDemoQuestionIndex] = useState(0);
  const conversationRef = useRef(null);
  const statusRef = useRef("ready");
  const transcriptRef = useRef([]);
  const settingsRef = useRef(null);
  const submitFeedbackRef = useRef(null);
  const isSubmittingRef = useRef(false);
  const mountedRef = useRef(true);

  const updateStatus = useCallback((nextStatus) => {
    statusRef.current = nextStatus;
    setStatus(nextStatus);
  }, []);

  const speakDemoText = useCallback((text) => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  }, []);

  const submitFeedback = useCallback(async () => {
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;

    const interviewTranscript = transcriptRef.current;
    const settings = settingsRef.current;
    if (!settings || interviewTranscript.filter((item) => item.role === "user").length < 2) {
      isSubmittingRef.current = false;
      updateStatus("ready");
      toast.error("Please complete a few interview responses before ending.");
      return;
    }

    updateStatus("processing");
    try {
      const result = await saveAiInterview({
        ...settings,
        transcript: interviewTranscript,
      });
      setFeedback(result.feedback);
      updateStatus("complete");
    } catch (error) {
      console.error("Could not create AI interview feedback:", error);
      updateStatus("error");
      toast.error(error.message || "Failed to generate interview feedback.");
    } finally {
      isSubmittingRef.current = false;
    }
  }, [updateStatus]);

  submitFeedbackRef.current = submitFeedback;

  const onDisconnect = useCallback(() => {
    conversationRef.current = null;
    if (!mountedRef.current) return;
    setIsSpeaking(false);
    if (transcriptRef.current.length > 0) {
      void submitFeedbackRef.current?.();
    } else {
      updateStatus("ready");
    }
  }, [updateStatus]);

  const onMessage = useCallback((message) => {
    if (!mountedRef.current) return;
    const role = message.role === "agent" ? "assistant" : "user";
    const content = message.message.trim();
    if (!content) return;
    const nextTranscript = [
      ...transcriptRef.current,
      { role, content },
    ];
    transcriptRef.current = nextTranscript;
    setTranscript(nextTranscript);
  }, []);

  const onError = useCallback((message, context) => {
    console.error("ElevenLabs interview error:", message, context);
    if (!mountedRef.current) return;
    if (statusRef.current === "connecting") updateStatus("ready");
    toast.error("The voice connection encountered a problem. Please try again.");
  }, [updateStatus]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      const conversation = conversationRef.current;
      conversationRef.current = null;
      if (conversation) void conversation.endSession();
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  const startDemoInterview = (event) => {
    event.preventDefault();
    const cleanRole = role.trim();
    if (cleanRole.length < 2) {
      toast.error("Enter the role you want to practice for.");
      return;
    }

    const settings = { role: cleanRole, experienceLevel, focus };
    const firstQuestion = demoQuestions[0];
    settingsRef.current = settings;
    transcriptRef.current = [{ role: "assistant", content: firstQuestion }];
    setTranscript(transcriptRef.current);
    setFeedback(null);
    setDemoResponse("");
    setDemoQuestionIndex(0);
    setDemoMode(true);
    isSubmittingRef.current = false;
    updateStatus("active");
    speakDemoText(firstQuestion);
  };

  const submitDemoResponse = () => {
    const content = demoResponse.trim();
    if (!content) {
      toast.error("Enter your response before continuing.");
      return;
    }

    const nextTranscript = [...transcriptRef.current, { role: "user", content }];
    transcriptRef.current = nextTranscript;
    setTranscript(nextTranscript);
    setDemoResponse("");

    const nextQuestionIndex = demoQuestionIndex + 1;
    if (nextQuestionIndex === demoQuestions.length) {
      void submitFeedbackRef.current?.();
      return;
    }

    const nextQuestion = demoQuestions[nextQuestionIndex];
    const transcriptWithQuestion = [
      ...nextTranscript,
      { role: "assistant", content: nextQuestion },
    ];
    transcriptRef.current = transcriptWithQuestion;
    setTranscript(transcriptWithQuestion);
    setDemoQuestionIndex(nextQuestionIndex);
    speakDemoText(nextQuestion);
  };

  const startInterview = async (event) => {
    event.preventDefault();
    const cleanRole = role.trim();
    if (cleanRole.length < 2) {
      toast.error("Enter the role you want to practice for.");
      return;
    }
    const settings = { role: cleanRole, experienceLevel, focus };
    settingsRef.current = settings;
    setDemoMode(false);
    transcriptRef.current = [];
    setTranscript([]);
    setFeedback(null);
    isSubmittingRef.current = false;
    updateStatus("connecting");

    const industryContext = focus === "Balanced" ? "technical and behavioral" : focus.toLowerCase();
    const instructions = `You are a professional, supportive job interviewer conducting a live voice mock interview for a ${experienceLevel} ${cleanRole} position. Focus on ${industryContext} questions. Ask one question at a time, wait for the candidate's response, and ask concise follow-up questions when useful. Keep your spoken turns brief and natural. Ask about five substantive questions, adapt them to the candidate's answers, and then thank them and clearly end the interview. Do not give the candidate answers during the interview.`;

    try {
      const conversationToken = await getElevenLabsConversationToken();
      const conversation = await Conversation.startSession({
        conversationToken,
        connectionType: "webrtc",
        overrides: {
          agent: {
            prompt: { prompt: instructions },
            firstMessage: `Hello! I'll be conducting a ${focus.toLowerCase()} mock interview for a ${cleanRole} role. Are you ready to begin?`,
          },
        },
        onConnect: () => {
          if (mountedRef.current) updateStatus("active");
        },
        onDisconnect,
        onMessage,
        onError,
        onModeChange: ({ mode }) => {
          if (mountedRef.current) setIsSpeaking(mode === "speaking");
        },
      });
      conversationRef.current = conversation;
    } catch (error) {
      console.error("Could not start ElevenLabs interview:", error);
      const failedWhileConnecting = statusRef.current === "connecting";
      updateStatus("ready");
      if (failedWhileConnecting) {
        toast.error(error.message || "Could not start the voice interview. Check your ElevenLabs agent and microphone permissions.");
      }
    }
  };

  const resetInterview = () => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    transcriptRef.current = [];
    settingsRef.current = null;
    setTranscript([]);
    setFeedback(null);
    setDemoMode(false);
    setDemoResponse("");
    setDemoQuestionIndex(0);
    updateStatus("ready");
  };

  const isBusy = ["connecting", "active", "processing"].includes(status);
  if (feedback) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle className="text-2xl">Interview feedback</CardTitle>
              <CardDescription className="mt-2">
                {settingsRef.current?.role} · {settingsRef.current?.experienceLevel}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 font-semibold">
              <Star className="h-4 w-4" />
              {feedback.totalScore}/100
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-muted-foreground">{feedback.finalAssessment}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {feedback.categoryScores.map((category) => (
                <div key={category.name} className="rounded-lg border p-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-semibold">{category.name}</h3>
                    <span className="text-sm font-medium">{category.score}/100</span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{category.comment}</p>
                </div>
              ))}
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              <FeedbackList title="What went well" items={feedback.strengths} />
              <FeedbackList title="Areas to practice" items={feedback.areasForImprovement} />
            </div>
            <Button onClick={resetInterview} className="gap-2">
              <RotateCcw className="h-4 w-4" />
              Start another interview
            </Button>
          </CardContent>
        </Card>
        {transcript.length > 0 && <TranscriptCard transcript={transcript} />}
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.75fr)]">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Set up your interview</CardTitle>
          <CardDescription>
            Choose a role and interview style. Your AI interviewer will ask questions out loud.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={startInterview} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="interview-role" className="text-sm font-medium">
                Role
              </label>
              <Input
                id="interview-role"
                value={role}
                onChange={(event) => setRole(event.target.value)}
                placeholder="e.g. Frontend Engineer"
                maxLength={100}
                disabled={isBusy}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Experience level</label>
              <Select value={experienceLevel} onValueChange={setExperienceLevel} disabled={isBusy}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {experienceLevels.map((level) => (
                    <SelectItem key={level} value={level}>{level}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Interview focus</label>
              <Select value={focus} onValueChange={setFocus} disabled={isBusy}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {interviewFocuses.map((item) => (
                    <SelectItem key={item} value={item}>{item}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" className="w-full gap-2" disabled={isBusy}>
              {status === "connecting" ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
              {status === "connecting" ? "Connecting..." : "Start voice interview"}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={startDemoInterview}
              disabled={isBusy}
            >
              Try demo interview (no ElevenLabs setup)
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className={`rounded-full p-3 ${isSpeaking ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                {status === "active" ? <Mic className="h-5 w-5" /> : <UserRound className="h-5 w-5" />}
              </div>
              <div>
                <CardTitle className="text-lg">AI Interviewer</CardTitle>
                <CardDescription>{statusLabels[status]}</CardDescription>
              </div>
            </div>
          </CardHeader>
          {status === "active" && (
            <CardContent>
              {demoMode ? (
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Demo voice uses your browser to speak. Type your answer below; no microphone or ElevenLabs account is needed.
                  </p>
                  <Textarea
                    value={demoResponse}
                    onChange={(event) => setDemoResponse(event.target.value)}
                    placeholder="Type your answer..."
                    maxLength={1500}
                    rows={4}
                  />
                  <Button className="w-full" onClick={submitDemoResponse}>
                    {demoQuestionIndex === demoQuestions.length - 1
                      ? "Submit answer and get feedback"
                      : "Submit answer"}
                  </Button>
                </div>
              ) : (
                <Button variant="destructive" className="w-full gap-2" onClick={() => void conversationRef.current?.endSession()}>
                  <MicOff className="h-4 w-4" />
                  End interview and get feedback
                </Button>
              )}
            </CardContent>
          )}
          {status === "processing" && (
            <CardContent className="flex items-center gap-2 text-sm text-muted-foreground">
              <LoaderCircle className="h-4 w-4 animate-spin" />
              Reviewing your responses...
            </CardContent>
          )}
          {status === "error" && (
            <CardContent>
              <Button variant="outline" className="w-full gap-2" onClick={() => void submitFeedback()}>
                <RotateCcw className="h-4 w-4" />
                Retry feedback
              </Button>
            </CardContent>
          )}
        </Card>
        {transcript.length > 0 && <TranscriptCard transcript={transcript} />}
      </div>
    </div>
  );
}

function FeedbackList({ title, items }) {
  return (
    <div className="space-y-2">
      <h3 className="font-semibold">{title}</h3>
      <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
        {items.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}
      </ul>
    </div>
  );
}

function TranscriptCard({ transcript }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Interview transcript</CardTitle>
      </CardHeader>
      <CardContent className="max-h-80 space-y-3 overflow-y-auto">
        {transcript.map((item, index) => (
          <div key={`${index}-${item.role}`} className="text-sm">
            <p className="font-semibold">{item.role === "assistant" ? "Interviewer" : "You"}</p>
            <p className="text-muted-foreground">{item.content}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
