import AylaApp from "@/components/ayla/AylaApp";
import SetupGuard from "@/components/SetupGuard";

export default function Page() {
  return (
    <SetupGuard>
      <AylaApp />
    </SetupGuard>
  );
}
