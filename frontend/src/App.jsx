import { useMemo, useState } from 'react';
import axios from 'axios';
import {
  ArrowLeft,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  CookingPot,
  ListChecks,
  Sparkles,
  WandSparkles,
} from 'lucide-react';
import ProfileCard from './components/ProfileCard';
import MetricsForm from './components/MetricsForm';

const API_BASE = 'http://127.0.0.1:8000';

const PROFILE_OPTIONS = [
  {
    name: 'Balanced Plan',
    subtitle: 'A simple meal plan for everyday use.',
    accent: 'bg-rose-100',
    button: 'Choose balanced',
  },
  {
    name: 'Light Plan',
    subtitle: 'A softer routine for simple eating goals.',
    accent: 'bg-sky-100',
    button: 'Choose light',
  },
  {
    name: 'Smart Budget',
    subtitle: 'A clear weekly view for easy shopping.',
    accent: 'bg-emerald-100',
    button: 'Choose budget',
  },
];

const WEEK_LABELS = {
  tier_1: 'Use first',
  tier_2: 'Fresh items',
  tier_3: 'Pantry items',
};

function cleanText(value) {
  if (!value) return '';
  return String(value)
    .replace(/c\(/g, '')
    .replace(/\)$/g, '')
    .replace(/^["\s]+|["\s]+$/g, '')
    .replace(/\\"/g, '"')
    .replace(/\.$/, '');
}

function formatSteps(steps) {
  if (!Array.isArray(steps)) return [];
  return steps
    .flatMap((step) => cleanText(step).split('" "').map((item) => cleanText(item)))
    .filter(Boolean);
}

function mealTone(mealType) {
  if (mealType === 'breakfast') return 'bg-amber-50 text-amber-700 border-amber-200';
  if (mealType === 'lunch') return 'bg-sky-50 text-sky-700 border-sky-200';
  return 'bg-violet-50 text-violet-700 border-violet-200';
}

export default function App() {
  const [view, setView] = useState('profile');
  const [plan, setPlan] = useState(null);
  const [groceryLists, setGroceryLists] = useState({});
  const [activeWeek, setActiveWeek] = useState(1);
  const [checkedItems, setCheckedItems] = useState({});
  const [expandedMeals, setExpandedMeals] = useState({});
  const [error, setError] = useState('');

  const planDays = plan?.monthly_plan || [];

  const overview = useMemo(() => {
    if (!planDays.length) return { days: 0, target: 0 };
    return {
      days: planDays.length,
      target: plan?.daily_target_calories || 0,
    };
  }, [planDays, plan]);

  const fetchPlan = async (metrics) => {
    setError('');
    setView('loading');
    try {
      const response = await axios.post(`${API_BASE}/generate-plan/`, metrics);
      setPlan(response.data);
      setGroceryLists({});
      setCheckedItems({});
      setExpandedMeals({});
      setActiveWeek(1);
      setView('dashboard');
    } catch (err) {
      const message = err?.response?.data?.detail || err.message || 'Could not load the plan.';
      setError(message);
      setView('form');
    }
  };

  const handleFetchGrocery = async (week) => {
    setActiveWeek(week);
    if (groceryLists[week] || !plan?.monthly_plan) return;

    try {
      const response = await axios.post(`${API_BASE}/grocery-list/${week}`, {
        plan: plan.monthly_plan,
      });
      setGroceryLists((prev) => ({ ...prev, [week]: response.data }));
    } catch (err) {
      const message = err?.response?.data?.detail || err.message || 'Could not load the grocery list.';
      setError(message);
    }
  };

  const toggleMeal = (day, mealType) => {
    const key = `${day}-${mealType}`;
    setExpandedMeals((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleCheckItem = (week, tier, idx) => {
    const key = `${week}-${tier}-${idx}`;
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const resetPlanner = () => {
    setPlan(null);
    setGroceryLists({});
    setCheckedItems({});
    setExpandedMeals({});
    setActiveWeek(1);
    setError('');
    setView('profile');
  };

  if (view === 'profile') {
    return (
      <div className="min-h-screen bg-app text-slate-800">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <section className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white px-4 py-2 text-sm text-slate-600 shadow-sm">
                <Sparkles size={16} className="text-rose-400" />
                Simple meal planner
              </div>
              <div className="space-y-4">
                <h1 className="text-4xl font-semibold leading-tight text-slate-900 md:text-5xl">
                  Plan your meals with a clean and easy view.
                </h1>
                <p className="max-w-2xl text-lg leading-8 text-slate-600">
                  Enter your details, get a 30-day plan, and check your weekly shopping list in one place.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="soft-card rounded-3xl p-5">
                  <p className="text-sm text-slate-500">Days</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">30</p>
                </div>
                <div className="soft-card rounded-3xl p-5">
                  <p className="text-sm text-slate-500">Meals each day</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">3</p>
                </div>
                <div className="soft-card rounded-3xl p-5">
                  <p className="text-sm text-slate-500">Shopping view</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">Weekly</p>
                </div>
              </div>
            </section>

            <section className="soft-card rounded-[2rem] p-6">
              <div className="mb-5">
                <p className="text-sm uppercase tracking-[0.18em] text-slate-400">Choose a style</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">Start here</h2>
              </div>
              <div className="grid gap-4">
                {PROFILE_OPTIONS.map((profile) => (
                  <ProfileCard
                    key={profile.name}
                    name={profile.name}
                    subtitle={profile.subtitle}
                    accent={profile.accent}
                    buttonLabel={profile.button}
                    onClick={() => {
                      setError('');
                      setView('form');
                    }}
                  />
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'form') {
    return (
      <div className="min-h-screen bg-app text-slate-800">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <section className="space-y-5">
              <button
                onClick={() => setView('profile')}
                className="button-secondary inline-flex items-center gap-2"
              >
                <ArrowLeft size={16} />
                Back
              </button>
              <div className="space-y-3">
                <p className="text-sm uppercase tracking-[0.18em] text-slate-400">Your details</p>
                <h1 className="text-4xl font-semibold leading-tight text-slate-900">
                  Fill in your details to create your plan.
                </h1>
                <p className="text-base leading-7 text-slate-600">
                  You will get a daily target, a day-by-day meal plan, and a shopping list for each week.
                </p>
              </div>
            </section>

            <section>
              <MetricsForm onSubmit={fetchPlan} error={error} />
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setView('profile')}
                  className="button-secondary"
                >
                  Change style
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'loading') {
    return (
      <div className="min-h-screen bg-app text-slate-800">
        <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 text-center">
          <div className="rounded-full border border-rose-200 bg-white p-6 shadow-sm">
            <CookingPot size={32} className="text-rose-400" />
          </div>
          <h1 className="mt-6 text-3xl font-semibold text-slate-900">Creating your plan</h1>
          <p className="mt-3 text-base text-slate-600">
            Please wait while we prepare your meals and shopping lists.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-app text-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="soft-card rounded-[2rem] px-6 py-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="rounded-2xl bg-rose-100 p-3">
                <CookingPot size={24} className="text-rose-500" />
              </div>
              <div>
                <p className="text-sm uppercase tracking-[0.18em] text-slate-400">Meal planner</p>
                <h1 className="mt-2 text-2xl font-semibold text-slate-900">Your monthly plan</h1>
                <p className="mt-2 text-sm text-slate-600">
                  Daily target: <span className="font-semibold text-slate-900">{overview.target} kcal</span>
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-rose-50 px-4 py-3">
                <p className="text-sm text-slate-500">Planned days</p>
                <p className="mt-1 text-2xl font-semibold text-slate-900">{overview.days}</p>
              </div>
              <div className="rounded-2xl bg-sky-50 px-4 py-3">
                <p className="text-sm text-slate-500">Meals each day</p>
                <p className="mt-1 text-2xl font-semibold text-slate-900">3</p>
              </div>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={() => handleFetchGrocery(activeWeek)}
              className="button-primary inline-flex items-center gap-2"
            >
              <ClipboardList size={16} />
              Load week {activeWeek} list
            </button>
            <button
              type="button"
              onClick={resetPlanner}
              className="button-secondary"
            >
              New plan
            </button>
          </div>
        </header>

        {error ? (
          <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        ) : null}

        <main className="mt-8 grid gap-8 xl:grid-cols-[0.8fr_1.2fr]">
          <section className="space-y-6">
            <div className="soft-card rounded-[2rem] p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-2xl bg-sky-100 p-3">
                  <ClipboardList size={22} className="text-sky-600" />
                </div>
                <div>
                  <p className="text-sm uppercase tracking-[0.18em] text-slate-400">Shopping list</p>
                  <h2 className="text-2xl font-semibold text-slate-900">Weekly list</h2>
                </div>
              </div>

              <div className="mb-5 flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5].map((week) => (
                  <button
                    key={week}
                    type="button"
                    onClick={() => handleFetchGrocery(week)}
                    className={`button-tab ${
                      activeWeek === week
                        ? 'button-tab-active'
                        : 'button-tab-idle'
                    }`}
                  >
                    Week {week}
                  </button>
                ))}
              </div>

              {groceryLists[activeWeek] ? (
                <div className="space-y-4">
                  {['tier_1', 'tier_2', 'tier_3'].map((tier) => (
                    <div key={tier} className="rounded-3xl bg-slate-50 p-4">
                      <div className="mb-3">
                        <h3 className="text-lg font-semibold text-slate-900">{WEEK_LABELS[tier]}</h3>
                        <p className="text-sm text-slate-500">
                          {groceryLists[activeWeek][tier]?.length || 0} items
                        </p>
                      </div>

                      <div className="mb-2 grid grid-cols-[1fr_auto] gap-4 px-1 text-xs uppercase tracking-[0.12em] text-slate-400">
                        <span>Item</span>
                        <span>Amount</span>
                      </div>

                      <div className="space-y-2">
                        {groceryLists[activeWeek][tier]?.length ? (
                          groceryLists[activeWeek][tier].map((item, idx) => {
                            const isChecked = checkedItems[`${activeWeek}-${tier}-${idx}`];
                            return (
                              <button
                                key={`${tier}-${idx}`}
                                type="button"
                                onClick={() => toggleCheckItem(activeWeek, tier, idx)}
                                className={`grid w-full grid-cols-[1fr_auto] items-center gap-4 rounded-2xl border px-3 py-3 text-left shadow-sm transition ${
                                  isChecked
                                    ? 'border-emerald-200 bg-emerald-50 opacity-70'
                                    : 'border-white bg-white hover:border-rose-200 hover:bg-rose-50'
                                }`}
                              >
                                <span className={`text-sm ${isChecked ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                                  {item.item}
                                </span>
                                <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">
                                  {item.amount || `${item.quantity}${item.unit ? ` ${item.unit}` : ''}`}
                                </span>
                              </button>
                            );
                          })
                        ) : (
                          <div className="rounded-2xl bg-white px-4 py-4 text-sm text-slate-500 shadow-sm">
                            No items in this group.
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-3xl bg-slate-50 px-5 py-8 text-center text-sm text-slate-500">
                  Choose a week to see the shopping list.
                </div>
              )}
            </div>

            <div className="soft-card rounded-[2rem] p-6">
              <div className="mb-4 flex items-center gap-3">
                <div className="rounded-2xl bg-emerald-100 p-3">
                  <ListChecks size={22} className="text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm uppercase tracking-[0.18em] text-slate-400">Actions</p>
                  <h2 className="text-2xl font-semibold text-slate-900">Manage plan</h2>
                </div>
              </div>
              <button
                type="button"
                onClick={resetPlanner}
                className="button-secondary"
              >
                Start again
              </button>
            </div>
          </section>

          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.18em] text-slate-400">Meal plan</p>
                <h2 className="mt-1 text-3xl font-semibold text-slate-900">Daily cards</h2>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600 shadow-sm">
                <CalendarDays size={16} />
                {planDays.length} days
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {planDays.map((day) => (
                <article key={day.day} className="soft-card rounded-[2rem] p-5">
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-400">Day {day.day}</p>
                      <h3 className="text-xl font-semibold text-slate-900">Meals</h3>
                    </div>
                    <div className="rounded-full bg-rose-50 px-3 py-1 text-sm text-rose-600">
                      3 meals
                    </div>
                  </div>

                  <div className="space-y-4">
                    {Object.entries(day.meals).map(([mealType, meal]) => {
                      const mealKey = `${day.day}-${mealType}`;
                      const isExpanded = expandedMeals[mealKey];
                      const steps = formatSteps(meal.steps);

                      return (
                        <div key={mealType} className="rounded-3xl bg-slate-50 p-4">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <span className={`inline-flex rounded-full border px-3 py-1 text-xs capitalize ${mealTone(mealType)}`}>
                                {mealType}
                              </span>
                              <h4 className="mt-3 text-lg font-semibold text-slate-900">{meal.name}</h4>
                              <p className="mt-1 text-sm text-slate-500">
                                {meal.calories} kcal • {meal.minutes} min
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleMeal(day.day, mealType)}
                              className="button-icon"
                            >
                              {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                            </button>
                          </div>

                          <div className="mt-4">
                            <p className="text-sm font-medium text-slate-700">Ingredients</p>
                            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
                              {Array.isArray(meal.ingredients) && meal.ingredients.length ? (
                                meal.ingredients.slice(0, 5).map((ingredient, index) => (
                                  <li key={`${mealKey}-ingredient-${index}`}>{cleanText(ingredient)}</li>
                                ))
                              ) : (
                                <li>No ingredients listed.</li>
                              )}
                            </ul>
                          </div>

                          {isExpanded ? (
                            <div className="mt-4 border-t border-slate-200 pt-4">
                              <p className="text-sm font-medium text-slate-700">Steps</p>
                              <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-slate-600">
                                {steps.length ? (
                                  steps.map((step, index) => (
                                    <li key={`${mealKey}-step-${index}`}>{step}</li>
                                  ))
                                ) : (
                                  <li>No steps available.</li>
                                )}
                              </ol>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => toggleMeal(day.day, mealType)}
                              className="mt-4 button-secondary text-sm"
                            >
                              Show steps
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </article>
              ))}
            </div>
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="button-secondary inline-flex items-center gap-2"
              >
                <WandSparkles size={16} />
                Back to top
              </button>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
