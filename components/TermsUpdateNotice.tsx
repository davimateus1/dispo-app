import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { AuthService } from "@/services/auth";
import { showDialog } from "@/components/Dialog";
import { TermsModal } from "@/components/TermsModal";

/** Tells users who accepted an older version that the terms changed (policy, section 14). */
export function TermsUpdateNotice() {
  const { t } = useTranslation();
  const [showTerms, setShowTerms] = useState(false);

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        if (!(await AuthService.needsTermsUpdate())) return;
        showDialog(t("termsUpdate.title"), t("termsUpdate.message"), [
          { text: t("termsUpdate.read"), style: "cancel", onPress: () => setShowTerms(true) },
          { text: t("termsUpdate.accept"), onPress: () => AuthService.acceptCurrentTerms() },
        ]);
      } catch (error) {
        console.warn("Terms check failed:", error);
      }
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <TermsModal
      visible={showTerms}
      onClose={() => {
        setShowTerms(false);
        AuthService.acceptCurrentTerms().catch(() => {});
      }}
    />
  );
}
