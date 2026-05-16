import PinGate from "@/components/PinGate";
import PaiDashboard from "@/components/pai/PaiDashboard";
import SetupGuard from "@/components/SetupGuard";

export default function PaiPage() {
  return (
    <SetupGuard>
      <PinGate>
        <PaiDashboard />
      </PinGate>
    </SetupGuard>
  );
}
