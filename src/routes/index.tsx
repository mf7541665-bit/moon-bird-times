import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { User, Users, Calendar, Clock, MapPin, Loader2, Sparkles, ChevronLeft, ChevronRight, ArrowLeft, Bird } from "lucide-react";
import { Button } from "@/components/ui/button";
import { runPanchapakshi, type PanchapakshiApiResult, type PanchapakshiInput } from "@/lib/panchapakshi/api.functions";
import { BIRDS, ACTIVITIES, type ActivityKey, type BirdKey } from "@/lib/panchapakshi/tables";
import { NAKSHATRAS, RASIS, YOGAS } from "@/lib/panchapakshi/horoscope";
import heroImg from "@/assets/panchapakshi-hero.jpg";
import { searchOfflinePlaces, formatOfflinePlace, type OfflinePlace } from "@/lib/panchapakshi/places";
import { CircularTimePicker } from "@/components/panchapakshi/CircularTimePicker";
import { PadupatchiCard } from "@/components/panchapakshi/PadupatchiCard";


export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "பஞ்சபக்ஷி நேரக் கணிப்பு | Panchapakshi" },
      {
        name: "description",
        content: "பிறந்த நேரத்தை எளிதாக உள்ளிட்டு ஜென்ம பட்சி மற்றும் பஞ்சபக்ஷி கணிப்புகளை அறியுங்கள்.",
      },
      { property: "og:title", content: "பஞ்சபக்ஷி நேரக் கணிப்பு | Panchapakshi" },
      {
        property: "og:description",
        content: "பிறந்த தேதி, நேரம், இடத்தை உள்ளிட்டு உங்கள் ஜென்ம பட்சி கணிப்பை பார்க்கவும்.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://urpanjapakshi.lovable.app/" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "பஞ்சபக்ஷி நேரக் கணிப்பு | Panchapakshi" },
      {
        name: "twitter:description",
        content: "பிறந்த தேதி, நேரம், இடத்தை உள்ளிட்டு உங்கள் ஜென்ம பட்சி கணிப்பை பார்க்கவும்.",
      },
    ],
    links: [{ rel: "canonical", href: "https://urpanjapakshi.lovable.app/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "பஞ்சபக்ஷி நேரக் கணிப்பு | Panchapakshi",
          url: "https://urpanjapakshi.lovable.app/",
          description:
            "பிறந்த தேதி, நேரம், இடத்தை உள்ளிட்டு உங்கள் ஜென்ம பட்சி கணிப்பை பார்க்கவும்.",
          applicationCategory: "LifestyleApplication",
          operatingSystem: "Any",
          inLanguage: ["ta", "en"],
        }),
      },
    ],
  }),
  component: PanchapakshiPage,
});

const BIRD_EMOJI: Record<BirdKey, string> = {
  vulture: "🦅",
  owl: "🦉",
  crow: "🐦‍⬛",
  cock: "🐓",
  peacock: "🦚",
};

// Activity → semantic color (green = auspicious, red = inauspicious, amber = neutral)
const ACT_COLOR: Record<ActivityKey, string> = {
  eat: "text-positive",
  walk: "text-positive",
  rule: "text-positive",
  sleep: "text-rest",
  die: "text-destructive",
};
const ACT_UNDERLINE: Record<ActivityKey, string> = {
  eat: "bg-positive",
  walk: "bg-positive",
  rule: "bg-positive",
  sleep: "bg-rest",
  die: "bg-destructive",
};

function todayLocalYmd() {
  const d = new Date();
  const y = d.getFullYear();
  const m = (d.getMonth() + 1).toString().padStart(2, "0");
  const day = d.getDate().toString().padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function shiftYmd(ymd: string, days: number) {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  const yy = dt.getFullYear();
  const mm = (dt.getMonth() + 1).toString().padStart(2, "0");
  const dd = dt.getDate().toString().padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

type Screen = "form" | "info" | "activities" | "detail";
type Selected = { block: "day" | "night"; slotIdx: number } | null;

function PanchapakshiPage() {
  const runFn = useServerFn(runPanchapakshi);
  const mut = useMutation({ mutationFn: (data: PanchapakshiInput) => runFn({ data }) });

  const [screen, setScreen] = useState<Screen>("form");
  const [dayNight, setDayNight] = useState<"day" | "night">("day");
  const [selected, setSelected] = useState<Selected>(null);

  const [name, setName] = useState("");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [day, setDay] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [hour, setHour] = useState("6");
  const [minute, setMinute] = useState("0");
  const [ampm, setAmpm] = useState<"AM" | "PM">("AM");
  const [place, setPlace] = useState("");
  const [placeCoords, setPlaceCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [viewDate, setViewDate] = useState<string>(todayLocalYmd());

  function submit(vd: string, advance: boolean) {
    mut.mutate(
      {
        name, gender,
        day: parseInt(day, 10),
        month: parseInt(month, 10),
        year: parseInt(year, 10),
        hour: parseInt(hour, 10),
        minute: parseInt(minute, 10),
        ampm, place,
        latitude: placeCoords?.lat,
        longitude: placeCoords?.lon,
        viewDate: vd,
      },
      { onSuccess: () => { if (advance) setScreen("info"); } },
    );
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const d = parseInt(day, 10), m = parseInt(month, 10), y = parseInt(year, 10);
    const hh = parseInt(hour, 10), mm = parseInt(minute, 10);
    if (!name.trim()) return alert("பெயரை உள்ளிடவும் (Enter name)");
    if (!Number.isFinite(d) || !Number.isFinite(m) || !Number.isFinite(y))
      return alert("பிறந்த தேதியை முழுமையாக தேர்ந்தெடுக்கவும் (Select full date of birth)");
    if (!Number.isFinite(hh) || !Number.isFinite(mm))
      return alert("பிறந்த நேரத்தை தேர்ந்தெடுக்கவும் (Select time of birth)");
    if (!place.trim()) return alert("பிறந்த இடத்தை உள்ளிடவும் (Enter place of birth)");
    submit(viewDate, true);
  }

  function onViewDateChange(v: string) {
    setViewDate(v);
    if (mut.data) submit(v, false);
  }

  const data = mut.data;

  if (screen === "form" || !data) {
    return (
      <FormScreen
        onSubmit={onSubmit}
        pending={mut.isPending}
        error={mut.isError ? (mut.error as Error).message : null}
        {...{ name, setName, gender, setGender, day, setDay, month, setMonth, year, setYear, hour, setHour, minute, setMinute, ampm, setAmpm, place, setPlace, placeCoords, setPlaceCoords }}
      />
    );
  }

  if (screen === "info") {
    return (
      <InfoScreen
        data={data}
        name={name}
        place={place}
        viewDate={viewDate}
        onViewDateChange={onViewDateChange}
        pending={mut.isPending}
        onBack={() => setScreen("form")}
        onNext={() => setScreen("activities")}
      />
    );
  }

  if (screen === "activities") {
    return (
      <ActivitiesScreen
        data={data}
        viewDate={viewDate}
        onViewDateChange={onViewDateChange}
        pending={mut.isPending}
        dayNight={dayNight}
        setDayNight={setDayNight}
        onBack={() => setScreen("info")}
        onOpenSlot={(slotIdx) => { setSelected({ block: dayNight, slotIdx }); setScreen("detail"); }}
      />
    );
  }

  // detail
  return (
    <DetailScreen
      data={data}
      selected={selected!}
      onBack={() => setScreen("activities")}
    />
  );
}

/* ============================================================
 *  SCREEN 1 — Form
 * ============================================================ */
function FormScreen(props: {
  onSubmit: (e: React.FormEvent) => void;
  pending: boolean;
  error: string | null;
  name: string; setName: (v: string) => void;
  gender: "male" | "female"; setGender: (v: "male" | "female") => void;
  day: string; setDay: (v: string) => void;
  month: string; setMonth: (v: string) => void;
  year: string; setYear: (v: string) => void;
  hour: string; setHour: (v: string) => void;
  minute: string; setMinute: (v: string) => void;
  ampm: "AM" | "PM"; setAmpm: (v: "AM" | "PM") => void;
  place: string; setPlace: (v: string) => void;
  placeCoords: { lat: number; lon: number } | null;
  setPlaceCoords: (v: { lat: number; lon: number } | null) => void;
}) {
  const { onSubmit, pending, error } = props;
  return (
    <main className="min-h-screen bg-background">
      <TopBar title="பஞ்சபக்ஷி" />
      <div className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
        <section className="relative mt-5 grid min-h-40 grid-cols-[minmax(0,1fr)_auto] items-center overflow-hidden rounded-lg border border-primary/15 bg-primary px-5 py-4 text-primary-foreground sm:min-h-48 sm:px-8">
          <div className="relative z-10 py-1">
            <p className="inline-flex items-center gap-2 rounded-md border border-primary-foreground/20 bg-primary-foreground/10 px-2.5 py-1.5 text-[11px] font-semibold">
              <Sparkles className="h-3.5 w-3.5 text-brand" />
              ஜென்ம கணிப்பு · திதி · நட்சத்திரம்
            </p>
            <h2 className="mt-3 text-xl font-bold sm:text-2xl">உங்கள் ஜென்ம பட்சி</h2>
            <p className="mt-1 max-w-lg text-xs leading-relaxed text-primary-foreground/75 sm:text-sm">
              பஞ்சபக்ஷி சாஸ்திரத்தின் ஐந்து பறவைகள் வழி உங்கள் நாளைக் காணுங்கள்.
            </p>
          </div>
          <img
            src={heroImg}
            alt="Five sacred birds of Panchapakshi Shastra"
            className="relative z-10 -mr-2 w-24 rounded-md border border-primary-foreground/20 object-contain shadow-sm sm:mr-0 sm:w-36 md:w-40"
            width={1024}
            height={1024}
            loading="lazy"
          />
        </section>

        <section className="mx-auto mt-5 max-w-4xl rounded-lg border border-border/70 bg-card p-4 shadow-sm sm:p-7">
          <form onSubmit={onSubmit} className="grid grid-cols-1 gap-x-8 gap-y-5 md:grid-cols-2">
            <Field label="பெயர்">
              <IconInput icon={<User className="h-4 w-4" />}>
                <input required value={props.name} onChange={(e) => props.setName(e.target.value)} placeholder="பெயரை உள்ளிடவும்" className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground/70" maxLength={100} />
              </IconInput>
            </Field>

            <Field label="பாலினம்">
              <div className="flex min-h-12 items-center gap-5 rounded-lg border border-input bg-background px-3">
                <Users className="h-4 w-4 text-muted-foreground" />
                <Radio checked={props.gender === "male"} onChange={() => props.setGender("male")} label="ஆண்" />
                <Radio checked={props.gender === "female"} onChange={() => props.setGender("female")} label="பெண்" />
              </div>
            </Field>

            <Field label="பிறந்த தேதி" className="md:col-span-2">
              <div className="flex flex-wrap items-center gap-2 rounded-lg border border-input bg-background p-2.5">
                <Calendar className="mr-1 h-4 w-4 shrink-0 text-primary" />
                <select aria-label="பிறந்த நாள்" value={props.day} onChange={(e) => props.setDay(e.target.value)} className="min-w-16 flex-1 rounded-md border border-input bg-card px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-ring/40">
                  {[...Array(31)].map((_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}
                </select>
                <select aria-label="பிறந்த மாதம்" value={props.month} onChange={(e) => props.setMonth(e.target.value)} className="min-w-16 flex-1 rounded-md border border-input bg-card px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-ring/40">
                  {[...Array(12)].map((_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}
                </select>
                <select aria-label="பிறந்த ஆண்டு" value={props.year} onChange={(e) => props.setYear(e.target.value)} className="min-w-24 flex-1 rounded-md border border-input bg-card px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-ring/40">
                  {Array.from({ length: 201 }, (_, i) => 2026 - i).map((year) => <option key={year} value={year}>{year}</option>)}
                </select>
              </div>
            </Field>

            <Field label="பிறந்த நேரம்" className="md:col-span-2">
              <CircularTimePicker
                hour={props.hour}
                minute={props.minute}
                ampm={props.ampm}
                setHour={props.setHour}
                setMinute={props.setMinute}
                setAmpm={props.setAmpm}
              />
            </Field>

            <Field label="பிறந்த இடம்" className="md:col-span-2">
              <PlaceAutocomplete
                value={props.place}
                onChange={(v) => { props.setPlace(v); props.setPlaceCoords(null); }}
                onSelect={(s) => { props.setPlace(s.display); props.setPlaceCoords({ lat: s.lat, lon: s.lon }); }}
                selected={props.placeCoords}
              />
            </Field>

            <div className="flex justify-end pt-1 md:col-span-2">
              <Button type="submit" disabled={pending} className="h-12 w-full rounded-md px-8 font-bold sm:w-auto sm:min-w-52">
                {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                {pending ? "கணக்கிடுகிறது" : "கணிப்பைக் காண்க"}
              </Button>
            </div>
          </form>
        </section>

        {error && (
          <div className="mx-auto mt-4 max-w-4xl rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
            {error}
          </div>
        )}

        <footer className="mx-auto mt-8 max-w-4xl border-t border-border pt-4 text-sm text-muted-foreground">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>© 2026 Panchapakshi</span>
            <Link
              to="/privacy-policy"
              className="font-semibold text-primary underline underline-offset-4 hover:text-primary/80"
            >
              Privacy Policy · தனியுரிமைக் கொள்கை
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}

/* ============================================================
 *  SCREEN 2 — Bird info + date navigator
 * ============================================================ */
function InfoScreen({ data, name, place, viewDate, onViewDateChange, pending, onBack, onNext }: {
  data: PanchapakshiApiResult; name: string; place: string;
  viewDate: string; onViewDateChange: (v: string) => void; pending: boolean;
  onBack: () => void; onNext: () => void;
}) {
  const bird = BIRDS[data.birthBird];
  const todayYmd = todayLocalYmd();
  return (
    <main className="min-h-screen bg-background pb-24">
      <TopBar title="பஞ்சபக்ஷி" onBack={onBack} />
      <DateNavigator viewDate={viewDate} onViewDateChange={onViewDateChange} pending={pending} isToday={viewDate === todayYmd} />

      <div className="mx-auto mt-6 max-w-3xl px-4 sm:px-5">
        <div className="rounded-lg border border-border/70 bg-card p-5 shadow-sm sm:p-7">
          <h2 className="mb-6 text-center text-lg font-bold text-primary">நடப்பு பட்சி</h2>

          <div className="flex items-center justify-center gap-3 mb-6">
            <span className={`inline-block h-3.5 w-3.5 rounded-full ${data.paksha === "valarpirai" ? "bg-emerald-500" : "bg-red-500"}`} />
            <span className="font-bold text-primary">
              {data.paksha === "valarpirai" ? "வளர் பிறை" : "தேய் பிறை"} பகல்
            </span>
          </div>

          <dl className="divide-y divide-border/60 text-sm">
            <InfoRow label="பெயர்" value={name} />
            <InfoRow label="பிறந்த இடம்" value={place} />
            <InfoRow label="ஜென்ம நட்சத்திரம்" value={`${NAKSHATRAS[data.horoscope.nakshatra.index - 1].ta} (${NAKSHATRAS[data.horoscope.nakshatra.index - 1].en}) `} />
            <InfoRow label="ஜென்ம பட்சி" value={`${BIRD_EMOJI[data.birthBird]} ${bird.ta}`} />
            <InfoRow label="பிறப்பு பக்ஷம்" value={data.paksha === "valarpirai" ? "சுக்ல பக்ஷம் (வளர் பிறை)" : "க்ருஷ்ண பக்ஷம் (தேய் பிறை)"} />
            <InfoRow label="வாரம்" value={["ஞாயிறு","திங்கள்","செவ்வாய்","புதன்","வியாழன்","வெள்ளி","சனி"][data.weekday]} />
            <InfoRow label="சூரிய உதயம்" value={fmtTime(data.sunrise, data.input.tzOffsetMin)} />
            <InfoRow label="சூரிய அஸ்தமனம்" value={fmtTime(data.sunset, data.input.tzOffsetMin)} />
          </dl>

        </div>

        <div className="mt-6">
          <PadupatchiCard data={data} />
        </div>

          <Button
          onClick={onNext}
            className="mt-6 h-12 w-full rounded-md font-bold"
          >
            பட்சியின் நிலைகள் <ChevronRight className="h-4 w-4" />
          </Button>
      </div>
    </main>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[minmax(0,7rem)_auto_minmax(0,1fr)] items-start gap-3 py-3">
      <dt className="text-muted-foreground">{label}</dt>
      <span className="text-muted-foreground">:</span>
      <dd className="min-w-0 font-semibold text-primary">{value}</dd>
    </div>
  );
}

/* ============================================================
 *  SCREEN 3 — Activity cards (Pakal / Iravu toggle)
 * ============================================================ */
function ActivitiesScreen({
  data,
  viewDate,
  onViewDateChange,
  pending,
  dayNight,
  setDayNight,
  onBack,
  onOpenSlot
}: {
  data: PanchapakshiApiResult;
  viewDate: string;
  onViewDateChange: (v: string) => void;
  pending: boolean;
  dayNight: "day" | "night";
  setDayNight: (v: "day" | "night") => void;
  onBack: () => void;
  onOpenSlot: (slotIdx: number) => void;
}) {
  const block = dayNight === "day" ? data.day : data.night;

  const tz = data.input.tzOffsetMin;
  const birthBird = data.birthBird;

  // ✅ 4 COMBINATION SEQUENCE
  const SEQUENCES = {
    valarpirai: {
      day:   ["eat", "walk", "rule", "sleep", "die"],
      night: ["die", "walk", "sleep", "eat", "rule"]
    },
    theipirai: {
      day:   ["walk", "eat", "die", "sleep", "rule"],
      night: ["eat", "sleep", "walk", "die", "rule"]
    }
  };

  // 👉 Pick correct sequence
  const SEQ =
    SEQUENCES[data.paksha === "valarpirai" ? "valarpirai" : "theipirai"][dayNight];

  const startIndex = 0;


  // ✅ Apply sequence rotation
  const slots = (block.slots || []).map((s, i) => {
    const activity = SEQ[(startIndex + i) % 5];

    return {
      ...s,
      activity,
      birdActivity: s?.birdActivities?.[birthBird] ?? activity
    };
  });

  return (
    <main className="min-h-screen bg-background pb-24">
      <TopBar title="பட்சியின் நிலைகள்" onBack={onBack} />

      <div className="mx-auto mt-5 max-w-3xl px-4 sm:px-5">
        {/* Toggle */}
        <div className="mb-5 flex items-center justify-center gap-2">
          <Toggle active={dayNight === "day"} onClick={() => setDayNight("day")} label="பகல்" />
          <Toggle active={dayNight === "night"} onClick={() => setDayNight("night")} label="இரவு" />
        </div>

        {/* Aatchi Pakshi (ruling bird for this block) */}
        <div className="mb-4 flex items-center gap-3 rounded-lg border border-brand/30 bg-brand/10 p-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-md bg-card text-3xl shadow-sm">{BIRD_EMOJI[block.ruling]}</span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-brand-deep">
              ஆட்சி பட்சி · Ruling Bird
            </p>
            <p className="text-base font-bold text-primary">
              {BIRDS[block.ruling].ta} <span className="text-muted-foreground font-medium">({BIRDS[block.ruling].en})</span>
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {dayNight === "day" ? "பகல்" : "இரவு"} · {data.paksha === "valarpirai" ? "வளர் பிறை" : "தேய் பிறை"} · {["ஞாயிறு","திங்கள்","செவ்வாய்","புதன்","வியாழன்","வெள்ளி","சனி"][data.weekday]}
              {block.ruling === data.birthBird && <span className="ml-2 font-semibold text-positive">· உங்கள் ஜென்ம பட்சி</span>}
            </p>
          </div>
        </div>

        {/* Date + Paksha */}
        <div className="mb-4 text-center text-xs text-muted-foreground">
          {viewDate.split("-").reverse().join("-")} ·{" "}
          {data.paksha === "valarpirai" ? "வளர் பிறை" : "தேய் பிறை"} · ஒவ்வொரு தொழிலும் 2 மணி 24 நிமிடம்
        </div>

        {/* Slots */}
        <div className="rounded-lg border border-border/70 bg-card p-3 shadow-sm sm:p-4">
          <div className="grid grid-cols-2 gap-4">
            {slots.map((s, i) => {
              const isCenter = i === 2;

              return (
                <button
                  key={i}
                  onClick={() => onOpenSlot(i)}
                  className={`text-center py-3 ${isCenter ? "col-span-2" : ""}`}
                >
                  <ActivityLabel activity={s.birdActivity} />
                  <p className="mt-2 text-xs font-medium text-muted-foreground">
                    {fmtTime(s.start, tz)} — {fmtTime(s.end, tz)}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Loader */}
        {pending && (
          <div className="mt-4 flex justify-center">
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          </div>
        )}

        {/* Info */}
        <div className="mt-5 rounded-lg border border-border/70 bg-secondary/40 p-4 text-xs leading-relaxed text-muted-foreground">
          <p>
            <b style={{ color: "var(--brand-deep)" }}>
              {BIRD_EMOJI[birthBird]} {BIRDS[birthBird].ta}
            </b>{" "}
            — உங்கள் ஜென்ம பட்சி. மேலே காட்டப்பட்ட{" "}
            {dayNight === "day" ? "பகல்" : "இரவு"} ·{" "}
            {data.paksha === "valarpirai" ? "வளர் பிறை" : "தேய் பிறை"} செயல்பாடு.
          </p>

          <p className="mt-2">
            ஒரு நிலையை தட்டி உள்ளிட்டு சூட்சம பட்சி காணவும்.
          </p>
        </div>

        {/* Change date */}
        <button
          onClick={onBack}
          className="mt-6 w-full rounded-full py-2.5 text-sm border border-input font-semibold"
        >
          தேதி மாற்று
        </button>

        <div className="mt-3">
          <DateNavigatorInline
            viewDate={viewDate}
            onViewDateChange={onViewDateChange}
            pending={pending}
          />
        </div>
      </div>
    </main>
  );
}

function ActivityLabel({ activity }: { activity: ActivityKey }) {
  const a = ACTIVITIES[activity];
  return (
    <div className="inline-flex flex-col items-center">
      <div className="inline-flex items-center gap-1">
        <span className={`text-xl font-bold ${ACT_COLOR[activity]}`}>{a.ta}</span>
        <span className={`text-sm ${ACT_COLOR[activity]}`}>▼</span>
      </div>
      <span className={`mt-1 block h-0.5 w-16 rounded-full ${ACT_UNDERLINE[activity]}`} />
    </div>
  );
}

function Toggle({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full px-6 py-2 border ${active ? "bg-sky-100 border-sky-200" : "bg-secondary border-border"}`}
    >
      <span className={`h-5 w-5 rounded-full border-2 grid place-items-center ${active ? "" : "border-input"}`} style={active ? { borderColor: "var(--brand-deep)" } : undefined}>
        {active && <span className="h-2.5 w-2.5 rounded-full" style={{ background: "var(--brand-deep)" }} />}
      </span>
      <span className="text-sm font-semibold">{label}</span>
    </button>
  );
}

/* ============================================================
 *  SCREEN 4 — Sub-slot (சூட்சம பட்சி) detail
 * ============================================================ */
function DetailScreen({
  data,
  selected,
  onBack,
}: {
  data: PanchapakshiApiResult;
  selected: NonNullable<Selected>;
  onBack: () => void;
}) {
  const block = selected.block === "day" ? data.day : data.night;
  const slot = block.slots[selected.slotIdx];

  const tz = data.input.tzOffsetMin;
  const birthBird = data.birthBird;
  const mainAct = slot.birdActivities[birthBird];

  // ✅ Paksha
  const paksha = data.paksha as "valarpirai" | "theipirai";

  // ✅ Day / Night
  const dayType = selected.block as "day" | "night";

  // ✅ Correct Sub-Order
  const SUB_ORDERS = {
    valarpirai: ["eat", "walk", "rule", "sleep", "die"],
    theipirai: ["sleep", "walk", "die", "rule", "eat"],
  } as const;

  const SUB_ORDER: readonly ActivityKey[] = SUB_ORDERS[paksha];

  // ✅ Fixed durations per activity (minutes) — constants per paksha + day/night
  const SUB_DURATION_BY_ACTIVITY: Record<
    "valarpirai" | "theipirai",
    Record<"day" | "night", Record<ActivityKey, number>>
  > = {
    valarpirai: {
      day:   { eat: 30, walk: 36, rule: 48, sleep: 18, die: 12 },
      night: { eat: 30, walk: 30, rule: 24, sleep: 24, die: 36 },
    },
    theipirai: {
      day:   { sleep: 12, walk: 36, die: 30, rule: 18, eat: 48 },
      night: { sleep: 18, walk: 42, die: 24, rule: 18, eat: 42 },
    },
  };

  const DURATION_MAP = SUB_DURATION_BY_ACTIVITY[paksha][dayType];

  // ✅ Generate Sub Slots using per-activity MINUTES
  let cursor = new Date(slot.start).getTime();

  const subSlots = SUB_ORDER.map((act) => {
    const start = new Date(cursor);
    cursor += DURATION_MAP[act] * 60 * 1000;
    const end = new Date(cursor);
    return { activity: act, start, end };
  });

  // ✅ Optional validation
  const totalSlotMinutes =
    (new Date(slot.end).getTime() - new Date(slot.start).getTime()) / 60000;

  const sum = SUB_ORDER.reduce((a, act) => a + DURATION_MAP[act], 0);


  if (Math.abs(sum - totalSlotMinutes) > 0.5) {
    console.warn(
      "⚠️ Sub-slot minutes mismatch. Check your Panchapakshi table values."
    );
  }

  return (
    <main className="min-h-screen bg-background pb-16">
      <TopBar title="பட்சியின் நிலைகள்" onBack={onBack} />

      <div className="mx-auto mt-5 max-w-3xl px-4 sm:px-5">
        <div className="rounded-lg border border-border/70 bg-card p-4 shadow-sm sm:p-6">
          <div className="rounded-md bg-secondary px-3 py-2 text-center">
            <span className="text-lg font-bold text-primary">சூட்சம பட்சி</span>
          </div>

          <div className="mt-4 text-center text-xs text-muted-foreground">
            முதன்மை நிலை: <b className={ACT_COLOR[mainAct]}>{ACTIVITIES[mainAct].ta}</b>{" "}
            · {fmtTime(slot.start.toString(), tz)} – {fmtTime(slot.end.toString(), tz)}
          </div>

          <div className="mt-5 divide-y divide-border">
            {subSlots.map((s, i) => (
              <div key={i} className="flex items-center justify-between gap-3 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-md bg-secondary text-xs font-bold text-primary">{i + 1}</span>
                  <span className={`text-base font-bold ${ACT_COLOR[s.activity]}`}>{ACTIVITIES[s.activity].ta}</span>
                </div>
                <p className="shrink-0 text-right font-mono text-xs tabular-nums text-muted-foreground sm:text-sm">
                  {fmtTimeSec(s.start.toISOString(), tz)} – {fmtTimeSec(s.end.toISOString(), tz)}
                </p>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-4 text-xs text-muted-foreground leading-relaxed px-2">
          சூட்சம பட்சி நேரங்கள் பாரம்பரிய நிமிட அளவுகளின்படி (பக்ஷம் + பகல்/இரவு) கணிக்கப்பட்டவை.
        </p>
      </div>
    </main>
  );
}

/* ============================================================
 *  Shared building blocks
 * ============================================================ */
function TopBar({ title, onBack }: { title: string; onBack?: () => void }) {
  return (
    <header className="relative border-b border-primary-foreground/10 bg-primary px-4 py-2.5 text-primary-foreground">
      <div className="mx-auto flex max-w-6xl items-center justify-center">
      {onBack && (
        <Button type="button" variant="ghost" size="icon" onClick={onBack} className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-foreground hover:bg-primary-foreground/10" aria-label="Back">
          <ArrowLeft className="h-5 w-5" />
        </Button>
      )}
      <div className="flex items-center gap-2.5">
        <span className="grid size-9 place-items-center rounded-md bg-brand text-brand-foreground"><Bird className="h-5 w-5" /></span>
        <div>
          <h1 className="text-base font-bold sm:text-lg">{title}</h1>
          <p className="text-[9px] font-semibold uppercase text-primary-foreground/65">Pancha Pakshi</p>
        </div>
      </div>
      </div>
    </header>
  );
}

const WEEKDAY_TA = ["ஞாயிறு","திங்கள்","செவ்வாய்","புதன்","வியாழன்","வெள்ளி","சனி"];
const WEEKDAY_EN = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const MONTHS_EN = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function ymdParts(ymd: string) {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return { y, m, d, weekday: dt.getDay(), monthName: MONTHS_EN[m - 1] };
}

function DateNavigator({ viewDate, onViewDateChange, pending, isToday }: { viewDate: string; onViewDateChange: (v: string) => void; pending: boolean; isToday: boolean }) {
  const p = ymdParts(viewDate);
  return (
    <div className="relative overflow-hidden border-b border-primary-foreground/10 bg-primary pb-12 pt-5 text-primary-foreground">
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-5">
        <div className="inline-flex items-center gap-2 text-xl font-bold">
          <Calendar className="h-5 w-5 text-brand" />
          <span>{`${p.d.toString().padStart(2,"0")} ${p.monthName} ${p.y}`}</span>
          {isToday && <span className="rounded-md bg-card px-2 py-0.5 text-[10px] font-bold uppercase text-primary">Today</span>}
          {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        </div>
        <div className="mt-1 text-sm opacity-90 font-semibold">
          {WEEKDAY_TA[p.weekday]} · {WEEKDAY_EN[p.weekday]}
        </div>
        <div className="mx-auto mt-4 inline-flex items-center gap-1 rounded-lg border border-primary-foreground/15 bg-primary-foreground/10 p-1">
          <Button
            type="button"
            onClick={() => onViewDateChange(shiftYmd(viewDate, -1))}
            disabled={pending}
            variant="ghost"
            className="h-10 rounded-md px-3 text-sm font-bold text-primary-foreground hover:bg-primary-foreground/10"
          >
            <ChevronLeft className="h-4 w-4" /> முந்தைய<br />தேதி
          </Button>
          <label className="inline-flex cursor-pointer items-center rounded-md bg-card px-3 py-2 text-sm font-bold text-primary" title="Pick date">
            <input type="date" value={viewDate} onChange={(e) => onViewDateChange(e.target.value)} className="sr-only" aria-label="Pick date" />
            <Calendar className="h-4 w-4" />
          </label>
          <Button
            type="button"
            onClick={() => onViewDateChange(shiftYmd(viewDate, +1))}
            disabled={pending}
            variant="ghost"
            className="h-10 rounded-md px-3 text-sm font-bold text-primary-foreground hover:bg-primary-foreground/10"
          >
            அடுத்த<br />தேதி <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="mt-3">
          <input
            type="date"
            value={viewDate}
            onChange={(e) => onViewDateChange(e.target.value)}
            className="rounded-md border border-primary-foreground/20 bg-card px-3 py-1.5 text-sm font-semibold text-primary shadow-sm"
            aria-label="Select date"
          />
        </div>
      </div>
      {/* Curved bottom */}
      <svg className="absolute bottom-0 left-0 w-full" viewBox="0 0 400 40" preserveAspectRatio="none" style={{ height: 24 }}>
        <path d="M0,40 Q200,0 400,40 L400,40 L0,40 Z" fill="var(--background)" />
      </svg>
    </div>
  );
}

function DateNavigatorInline({ viewDate, onViewDateChange, pending }: { viewDate: string; onViewDateChange: (v: string) => void; pending: boolean }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-lg border border-input bg-card px-2 py-1.5">
      <button onClick={() => onViewDateChange(shiftYmd(viewDate, -1))} disabled={pending} className="p-2 rounded-full hover:bg-secondary disabled:opacity-60" aria-label="Previous day">
        <ChevronLeft className="h-4 w-4" />
      </button>
      <input type="date" value={viewDate} onChange={(e) => onViewDateChange(e.target.value)} className="bg-transparent text-sm text-center outline-none" />
      <button onClick={() => onViewDateChange(shiftYmd(viewDate, +1))} disabled={pending} className="p-2 rounded-full hover:bg-secondary disabled:opacity-60" aria-label="Next day">
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return <div className={className}><label className="mb-2 block text-sm font-semibold text-foreground">{label}</label>{children}</div>;
}

function IconInput({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex min-h-12 items-center gap-3 rounded-lg border border-input bg-background px-3 transition focus-within:ring-2 focus-within:ring-ring/40">
      <span className="shrink-0 text-primary">{icon}</span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

function NumBox({ value, onChange, placeholder, min, max, wide }: { value: string; onChange: (v: string) => void; placeholder: string; min: number; max: number; wide?: boolean }) {
  return (
    <input required type="number" min={min} max={max} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={`rounded-md border border-input bg-background px-3 py-2.5 text-center text-sm outline-none transition focus:ring-2 focus:ring-ring/40 ${wide ? "w-24" : "w-20"}`} />
  );
}

function Radio({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button type="button" onClick={onChange} className="inline-flex items-center gap-2 text-foreground">
      <span className={`grid size-4 place-items-center rounded-full border ${checked ? "border-primary" : "border-input"}`}>
        {checked && <span className="size-2 rounded-full bg-primary" />}
      </span>
      <span className="text-sm font-medium">{label}</span>
    </button>
  );
}

function fmtTime(iso: string, tzOffsetMin: number) {
  const d = new Date(new Date(iso).getTime() + tzOffsetMin * 60_000);
  const hh = d.getUTCHours();
  const mm = d.getUTCMinutes().toString().padStart(2, "0");
  const h12 = ((hh + 11) % 12) + 1;
  return `${h12.toString().padStart(2, "0")}:${mm} ${hh < 12 ? "am" : "pm"}`;
}

function fmtTimeSec(iso: string, tzOffsetMin: number) {
  const d = new Date(new Date(iso).getTime() + tzOffsetMin * 60_000);
  const hh = d.getUTCHours();
  const mm = d.getUTCMinutes().toString().padStart(2, "0");
  const ss = d.getUTCSeconds().toString().padStart(2, "0");
  const h12 = ((hh + 11) % 12) + 1;
  return `${h12.toString().padStart(2, "0")}:${mm}:${ss} ${hh < 12 ? "am" : "pm"}`;
}

type PlaceSuggestion = { display: string; lat: number; lon: number };

function PlaceAutocomplete({
  value, onChange, onSelect, selected,
}: {
  value: string;
  onChange: (v: string) => void;
  onSelect: (s: PlaceSuggestion) => void;
  selected: { lat: number; lon: number } | null;
}) {
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (selected) return; // don't re-query after user picks
    const q = value.trim();
    if (q.length < 2) { setSuggestions([]); return; }

    // 1. Instant offline results (India / TN dataset)
    const offline = searchOfflinePlaces(q, 6).map<PlaceSuggestion>((p: OfflinePlace) => ({
      display: `${formatOfflinePlace(p)} · (offline)`,
      lat: p.lat,
      lon: p.lon,
    }));
    if (offline.length) { setSuggestions(offline); setOpen(true); }

    if (q.length < 3) return;
    const handle = setTimeout(async () => {
      abortRef.current?.abort();
      const ac = new AbortController();
      abortRef.current = ac;
      setLoading(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&addressdetails=0&limit=6&q=${encodeURIComponent(q)}`,
          { signal: ac.signal, headers: { Accept: "application/json" } },
        );
        const rows = (await res.json()) as Array<{ lat: string; lon: string; display_name: string }>;
        const online = rows.map((r) => ({ display: r.display_name, lat: parseFloat(r.lat), lon: parseFloat(r.lon) }));
        // Merge, dedupe by rounded coords, keep offline first
        const seen = new Set(offline.map((s) => `${s.lat.toFixed(2)},${s.lon.toFixed(2)}`));
        const merged = [...offline];
        for (const o of online) {
          const k = `${o.lat.toFixed(2)},${o.lon.toFixed(2)}`;
          if (!seen.has(k)) { merged.push(o); seen.add(k); }
        }
        setSuggestions(merged);
        setOpen(true);
      } catch {
        /* aborted or offline */
      } finally {
        setLoading(false);
      }
    }, 350);
    return () => clearTimeout(handle);
  }, [value, selected]);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <div ref={boxRef} className="relative">
      <div className="flex min-h-12 items-center gap-3 rounded-lg border border-input bg-background px-3 transition focus-within:ring-2 focus-within:ring-ring/40">
        <span className="shrink-0 text-primary"><MapPin className="h-4 w-4" /></span>
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <input
            required
            value={value}
            onChange={(e) => { onChange(e.target.value); setOpen(true); }}
            onFocus={() => { if (suggestions.length) setOpen(true); }}
            placeholder="ஊர் / நகரம் தேடவும்"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground/70"
            maxLength={200}
            autoComplete="off"
          />
          {loading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
          {selected && !loading && (
            <span className="whitespace-nowrap text-[10px] font-medium text-positive">
              {selected.lat.toFixed(3)}°, {selected.lon.toFixed(3)}°
            </span>
          )}
        </div>
      </div>
      {open && suggestions.length > 0 && (
        <ul className="absolute left-8 right-0 z-20 mt-1 max-h-64 overflow-auto rounded-lg border border-border bg-popover text-sm shadow-lg">
          {suggestions.map((s, i) => (
            <li key={`${s.lat},${s.lon},${i}`}>
              <button
                type="button"
                onClick={() => { onSelect(s); setOpen(false); }}
                className="w-full px-4 py-2 text-left hover:bg-accent"
              >
                {s.display}
              </button>
            </li>
          ))}
        </ul>
      )}
      {!selected && value.trim().length >= 3 && (
        <p className="mt-1 pl-8 text-[11px] text-muted-foreground">
          துல்லியமான ஜென்ம நட்சத்திரத்திற்கு பட்டியலில் ஒரு இடத்தைத் தேர்ந்தெடுக்கவும்.
        </p>
      )}
    </div>
  );
}

