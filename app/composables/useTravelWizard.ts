import type { TravelOptions } from "~/types/api";

export interface TripDraft {
  departure_location: string;
  destination_countries: string[];
  open_to_suggestions: boolean;
  hotel_name: string;
  check_in: string;
  check_out: string;
  date_flexibility: string;
  adults: number;
  children: number;
  child_ages: number[];
  flight_preference: string;
  hotel_preference: string;
  meal_preference: string;
  priorities: string[];
  insurance: boolean;
  budget_band: string;
  budget_currency: string;
  notes: string;
  guest_name: string;
  guest_email: string;
  consent: boolean;
  company: string;
}

/**
 * The travel wizard's state.
 *
 * One draft, three steps. The draft outlives the step - moving back and
 * forward never discards an answer, which is the whole reason this is a
 * wizard rather than three forms.
 *
 * Validation here is only about whether a step may be left. What is actually
 * valid is the API's answer, and its per-field errors are what the form
 * paints; these checks exist so somebody is not walked to the last step and
 * only then told the first one was incomplete.
 */
export function useTravelWizard(options: Ref<TravelOptions | null>) {
  const TOTAL_STEPS = 3;

  const step = ref(1);
  const furthest = ref(1);

  const draft = reactive<TripDraft>({
    departure_location: "Yerevan",
    destination_countries: [],
    open_to_suggestions: false,
    hotel_name: "",
    check_in: "",
    check_out: "",
    date_flexibility: "",
    adults: 2,
    children: 0,
    child_ages: [],
    flight_preference: "flexible",
    hotel_preference: "any",
    meal_preference: "any",
    priorities: [],
    insurance: false,
    budget_band: "",
    budget_currency: "AMD",
    notes: "",
    guest_name: "",
    guest_email: "",
    consent: false,
    company: "",
  });

  /** Ages follow the count, so the two can never disagree. */
  watch(
    () => draft.children,
    (count) => {
      const ages = draft.child_ages.slice(0, count);
      while (ages.length < count) ages.push(7);
      draft.child_ages = ages;
    },
  );

  const maxDestinations = computed(
    () => options.value?.meta.max_destinations ?? 5,
  );
  const maxPriorities = computed(() => options.value?.meta.max_priorities ?? 3);

  function toggleDestination(code: string) {
    if (draft.destination_countries.includes(code)) {
      draft.destination_countries = draft.destination_countries.filter(
        (c) => c !== code,
      );
      return;
    }

    if (draft.destination_countries.length >= maxDestinations.value) return;

    draft.destination_countries = [...draft.destination_countries, code];
  }

  function togglePriority(key: string) {
    if (draft.priorities.includes(key)) {
      draft.priorities = draft.priorities.filter((p) => p !== key);
      return;
    }

    if (draft.priorities.length >= maxPriorities.value) return;

    draft.priorities = [...draft.priorities, key];
  }

  /**
   * Whether a step has been answered well enough to move past it.
   *
   * Step 1 is where the trip is: somewhere to go (or explicitly nowhere in
   * particular) and dates that make a trip. Step 2 is preferences, all of
   * which have defaults, so it is always passable. Step 3 is who to reply to.
   */
  const stepErrors = computed<Record<number, string[]>>(() => ({
    1: [
      ...(draft.destination_countries.length === 0 && !draft.open_to_suggestions
        ? ["destination_countries"]
        : []),
      ...(draft.check_in === "" ? ["check_in"] : []),
      ...(draft.check_out === "" || draft.check_out <= draft.check_in
        ? ["check_out"]
        : []),
      ...(draft.adults < 1 ? ["adults"] : []),
      ...(draft.departure_location.trim() === "" ? ["departure_location"] : []),
    ],
    2: [],
    3: [
      ...(draft.guest_name.trim().length < 2 ? ["guest_name"] : []),
      ...(!draft.guest_email.includes("@") ? ["guest_email"] : []),
      ...(!draft.consent ? ["consent"] : []),
    ],
  }));

  const canLeaveStep = (n: number) => (stepErrors.value[n] ?? []).length === 0;

  function goTo(n: number) {
    step.value = Math.min(TOTAL_STEPS, Math.max(1, n));
    furthest.value = Math.max(furthest.value, step.value);
  }

  function next() {
    if (!canLeaveStep(step.value)) return false;
    goTo(step.value + 1);
    return true;
  }

  function back() {
    goTo(step.value - 1);
  }

  /** The payload, with empty strings dropped rather than sent as blanks. */
  function payload(locale: string) {
    const trimmed = <T>(value: T) => (value === "" ? undefined : value);

    return {
      departure_location: draft.departure_location.trim(),
      destination_countries: draft.destination_countries,
      open_to_suggestions: draft.open_to_suggestions,
      hotel_name: trimmed(draft.hotel_name.trim()),
      check_in: draft.check_in,
      check_out: draft.check_out,
      date_flexibility: trimmed(draft.date_flexibility),
      adults: draft.adults,
      children: draft.children,
      child_ages: draft.child_ages,
      flight_preference: draft.flight_preference,
      hotel_preference: draft.hotel_preference,
      meal_preference: draft.meal_preference,
      priorities: draft.priorities,
      insurance: draft.insurance,
      budget_band: trimmed(draft.budget_band),
      budget_currency: draft.budget_currency,
      notes: trimmed(draft.notes.trim()),
      guest_name: draft.guest_name.trim(),
      guest_email: draft.guest_email.trim(),
      consent: draft.consent,
      company: trimmed(draft.company),
      locale,
    };
  }

  return {
    TOTAL_STEPS,
    step,
    furthest,
    draft,
    stepErrors,
    canLeaveStep,
    goTo,
    next,
    back,
    toggleDestination,
    togglePriority,
    maxDestinations,
    maxPriorities,
    payload,
  };
}
