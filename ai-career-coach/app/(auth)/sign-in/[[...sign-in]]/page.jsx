import { SignIn } from "@clerk/nextjs";

export default function Page() {
  const demoEmail = "demo@jarvis.app";
  const demoPassword = "JarvisDemo123!";

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="w-full max-w-[400px] rounded-lg border bg-background p-4 text-sm shadow-sm">
        <p className="mb-2 font-semibold">Demo credentials</p>
        <p>
          <span className="font-medium">Email:</span>{" "}
          <code className="break-all">{demoEmail}</code>
        </p>
        <p>
          <span className="font-medium">Password:</span>{" "}
          <code>{demoPassword}</code>
        </p>
      </div>
      <SignIn initialValues={{ emailAddress: demoEmail }} />
    </div>
  );
}
