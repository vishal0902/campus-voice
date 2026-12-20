import { Link } from 'react-router-dom';

const ANONYMITY_STEPS = [
  {
    number: '01',
    title: 'Prove membership only',
    description:
      'Your enrollment number is hashed with HMAC-SHA256 just to confirm you belong to the college. Plain numbers are never stored or logged.',
  },
  {
    number: '02',
    title: 'No author link on complaints',
    description:
      'Submitted complaints contain zero personal details—no enrollment number, no anonId, no email, no IP address, and no user agent.',
  },
  {
    number: '03',
    title: 'Two separate identifiers',
    description:
      'You receive a private Tracking ID (GRV-XXXXXXXX) to check updates. The public board only uses a separate database ID and hides tracking IDs.',
  },
  {
    number: '04',
    title: 'Fair, one-vote support',
    description:
      'Upvotes store a separate anonymous hash paired with the complaint ID so each student votes once, without ever linking to who wrote the report.',
  },
];

export default function HomePage() {
  return (
    <div className="space-y-12">
      {/* Hero section */}
      <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-navy-900 via-navy-800 to-teal-900 px-6 py-12 text-white shadow-md sm:px-10 sm:py-16">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-teal-400/40 bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-200">
            <span className="h-2 w-2 rounded-full bg-teal-400" />
            Privacy-First Campus Grievance Portal
          </span>

          <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            Speak up about campus issues — safely and anonymously.
          </h1>

          <p className="mt-4 text-base leading-relaxed text-slate-200 sm:text-lg">
            Report hostel, mess, lab, academic, or harassment concerns without fear of being identified.
            Every complaint gets a tracking ID and visible status updates so nothing disappears into a paper box.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/submit" className="btn-primary px-5 py-3 text-sm sm:text-base">
              Submit a Complaint
            </Link>
            <Link
              to="/track"
              className="inline-flex items-center justify-center rounded-lg border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20 sm:text-base"
            >
              Track Status
            </Link>
            <Link
              to="/board"
              className="inline-flex items-center justify-center rounded-lg border border-teal-300/40 px-5 py-3 text-sm font-semibold text-teal-100 transition hover:bg-teal-500/20 sm:text-base"
            >
              View Public Board
            </Link>
          </div>
        </div>
      </section>

      {/* How anonymity works */}
      <section aria-labelledby="how-anonymity-heading">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              Built for Trust
            </p>
            <h2 id="how-anonymity-heading" className="mt-1 text-2xl font-bold text-navy-900">
              How anonymity works
            </h2>
          </div>
          <p className="max-w-md text-sm text-slate-600">
            Unlike paper boxes or emails, our workflow separates verification from submission so your voice stays protected.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ANONYMITY_STEPS.map((step) => (
            <div key={step.number} className="card p-5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-sm font-bold text-teal-700">
                {step.number}
              </span>
              <h3 className="mt-4 text-base font-semibold text-navy-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Quick category overview */}
      <section className="card p-6 sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="text-xl font-bold text-navy-900">Sensitive reports stay private</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Public issues like hostel repairs, mess hygiene, lab equipment, and academic schedules appear on the
              Public Board so classmates can upvote recurring problems. Reports under{' '}
              <span className="font-semibold text-navy-800">Harassment</span> are automatically hidden from the
              public board and handled strictly by authorized administrators.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
            <Link to="/verify" className="btn-navy">
              Verify Student ID
            </Link>
            <Link to="/board" className="btn-secondary">
              Browse Issues
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
