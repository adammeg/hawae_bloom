import { useState } from "react";
import { ScrollView, Share, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "@/components/content-reader";
import { familyStyles as styles } from "@/components/family-styles";
import { Check, Label, PrimaryButton } from "@/components/journey-ui";
import { Card, DecorativeBackdrop, Page } from "@/components/ui";
import { DATE_LOCALE } from "@/src/i18n/core";
import { tFamily as t } from "@/src/i18n/texts/family";
import { upcomingAppointments, useNow } from "@/src/lib/appointments";
import { pregnancyProgress } from "@/src/lib/care-timeline";
import { formatFullDate } from "@/src/lib/dates";
import { deliveryLandmarkText } from "@/src/lib/delivery-landmark-text";
import { localizedPregnancyWeekGuide } from "@/src/lib/localized-contents";
import { partnerMessage } from "@/src/lib/partner-message";
import { useCycle } from "@/src/state/cycle-context";
import { usePatientData } from "@/src/state/patient-data-context";

type Part = "week" | "baby" | "help" | "due" | "appointment";

/** She composes the message and sends it with the app of her choice: no account is linked. */
export default function PartnerScreen() {
  const { settings } = useCycle();
  const { data } = usePatientData();
  const [selected, setSelected] = useState<ReadonlySet<Part>>(new Set(["help"]));
  const lmp = settings.pregnancyLastPeriodStart;
  const progress = lmp ? pregnancyProgress(lmp) : null;
  const next = upcomingAppointments(data.appointments, useNow())[0];

  const parts: { id: Part; text: string | null }[] = [
    { id: "week", text: progress ? t("weekMessage", { weeks: progress.weeks, days: progress.extraDays }) : null },
    { id: "baby", text: progress ? (localizedPregnancyWeekGuide(progress.weeks)?.development ?? null) : null },
    // It speaks of the maternity unit and the baby: only during a pregnancy.
    { id: "help", text: progress ? t("helpMessage") : null },
    { id: "due", text: lmp ? deliveryLandmarkText(lmp, settings.pregnancySituation, formatFullDate) : null },
    {
      id: "appointment",
      text: next
        ? t("appointmentMessage", {
            date: formatFullDate(new Date(next.startsAt)),
            time: new Date(next.startsAt).toLocaleTimeString(DATE_LOCALE, { hour: "2-digit", minute: "2-digit" }),
          })
        : null,
    },
  ];
  const available = parts.some((part) => part.text);
  const labels: Record<Part, string> = {
    week: t("partWeek"),
    baby: t("partBaby"),
    help: t("partHelp"),
    due: t("partDue"),
    appointment: t("partAppointment"),
  };
  const message = partnerMessage(parts, selected, "Hawae Bloom");

  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content}>
          <ScreenHeader eyebrow={t("shareEyebrow")} title={t("shareHead")} accent={t("shareAccent")} />
          <Text style={styles.text}>{t("shareIntro")}</Text>
          {progress ? null : <Text style={styles.small}>{t("notPregnant")}</Text>}
          {available ? (
            <>
              <Card>
                {parts
                  .filter((part) => part.text)
                  .map((part) => (
                    <Check
                      key={part.id}
                      label={labels[part.id]}
                      value={selected.has(part.id)}
                      onChange={(checked) =>
                        setSelected((current) => {
                          const updated = new Set(current);
                          if (checked) updated.add(part.id);
                          else updated.delete(part.id);
                          return updated;
                        })
                      }
                    />
                  ))}
              </Card>
              <Label>{t("preview")}</Label>
              <Card>
                <Text style={styles.text}>{message ?? t("nothing")}</Text>
              </Card>
              <PrimaryButton
                label={t("send")}
                disabled={!message}
                onPress={() => void Share.share({ message: message! }).catch(() => undefined)}
              />
            </>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </Page>
  );
}
