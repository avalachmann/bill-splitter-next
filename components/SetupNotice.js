// Shown when .env.local is missing the Supabase settings.
export default function SetupNotice() {
  return (
    <section className="card">
      <h2>Supabase isn&apos;t connected yet</h2>
      <p className="hint">
        Copy <code>.env.example</code> to <code>.env.local</code>, fill in your Supabase project URL
        and anon key, then restart the app with <code>npm run dev</code>. See the README for the
        full setup.
      </p>
    </section>
  );
}
