import { useState, useEffect, useCallback } from "react";
import { ComplianceGateModal } from "./ComplianceGateModal";
import { GuidedTour } from "./GuidedTour";
import { WelcomeOverlay } from "./WelcomeConfetti";
import { useTeam } from "@/contexts/TeamContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

type OnboardingStage = "loading" | "compliance" | "tour" | "welcome" | "done";

export function OnboardingFlow() {
  const { currentUser } = useTeam();
  const { toast } = useToast();
  const [stage, setStage] = useState<OnboardingStage>("loading");
  const [profileId, setProfileId] = useState<string | null>(null);
  const [userName, setUserName] = useState(currentUser.name);

  // Check onboarding status on mount using the authenticated user
  useEffect(() => {
    async function checkStatus() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setStage("done"); // Not logged in, skip onboarding
          return;
        }

        const { data: profiles, error } = await supabase
          .from("profiles")
          .select("id, full_name, has_signed_manual, onboarding_completed")
          .eq("user_id", user.id)
          .limit(1);

        if (error || !profiles || profiles.length === 0) {
          // No profile found yet — skip onboarding until profile exists
          setStage("done");
          return;
        }

        const profile = profiles[0];
        setProfileId(profile.id);
        setUserName(profile.full_name || currentUser.name);

        if (!profile.has_signed_manual) {
          setStage("compliance");
        } else if (!profile.onboarding_completed) {
          setStage("tour");
        } else {
          setStage("done");
        }
      } catch {
        setStage("done");
      }
    }

    checkStatus();
  }, [currentUser]);

  const handleComplianceAccept = useCallback(async () => {
    if (profileId) {
      await supabase
        .from("profiles")
        .update({ has_signed_manual: true })
        .eq("id", profileId);
    }

    setStage("tour");
  }, [profileId]);

  const handleTourComplete = useCallback(async () => {
    if (profileId) {
      await supabase
        .from("profiles")
        .update({ onboarding_completed: true })
        .eq("id", profileId);
    }

    setStage("welcome");

    toast({
      title: `Welcome, ${userName}! 🎉`,
      description: "Your workspace is ready. Let's raise some capital.",
    });

    setTimeout(() => setStage("done"), 6000);
  }, [profileId, userName, toast]);

  if (stage === "loading" || stage === "done") return null;

  return (
    <>
      {stage === "compliance" && (
        <ComplianceGateModal
          userName={userName}
          onAccept={handleComplianceAccept}
        />
      )}
      {stage === "tour" && (
        <GuidedTour onComplete={handleTourComplete} />
      )}
      {stage === "welcome" && (
        <WelcomeOverlay userName={userName} />
      )}
    </>
  );
}
