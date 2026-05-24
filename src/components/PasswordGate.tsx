import type { FC } from "hono/jsx";

export const PasswordGate: FC<{ error?: string }> = ({ error }) => (
  <main class="flex min-h-screen items-center justify-center px-6">
    <section class="w-full max-w-md rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
      <header class="mb-6">
        <h1 class="text-2xl font-semibold text-slate-900">Microsite Builder</h1>
        <p class="mt-1 text-sm text-slate-500">
          Enter the team password to continue.
        </p>
      </header>
      <form method="post" action="/login" class="space-y-4">
        <div>
          <label
            for="password"
            class="mb-1 block text-sm font-medium text-slate-700"
          >
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autofocus
            autocomplete="current-password"
            class="block w-full rounded-lg border border-slate-200 px-3 py-2 text-base shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
          />
        </div>
        {error ? (
          <p
            role="alert"
            class="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          class="block w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
        >
          Sign in
        </button>
      </form>
    </section>
  </main>
);
