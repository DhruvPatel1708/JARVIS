import AIInterview from "./_components/ai-interview";

export default function AIInterviewPage() {
  return (
    <div className="container mx-auto space-y-6 py-6">
      <div>
        <h1 className="text-5xl font-bold gradient-title">AI Interview</h1>
        <p className="mt-2 text-muted-foreground">
          Practice out loud with an AI interviewer and get personalized feedback.
        </p>
      </div>
      <AIInterview />
    </div>
  );
}
