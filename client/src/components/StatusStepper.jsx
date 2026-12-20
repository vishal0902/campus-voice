const FLOW_STEPS = ['Submitted', 'Under Review', 'In Progress', 'Resolved'];

export default function StatusStepper({ status, rejectionReason }) {
  const isRejected = status === 'Rejected';
  const activeIndex = isRejected ? -1 : FLOW_STEPS.indexOf(status);

  return (
    <div className="w-full">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {FLOW_STEPS.map((step, index) => {
          const isCompleted = !isRejected && activeIndex > index;
          const isCurrent = !isRejected && activeIndex === index;

          let circleClasses = 'border-slate-300 bg-white text-slate-400';
          let labelClasses = 'text-slate-500';

          if (isCompleted) {
            circleClasses = 'border-teal-600 bg-teal-600 text-white';
            labelClasses = 'text-teal-800';
          } else if (isCurrent) {
            circleClasses = 'border-navy-800 bg-navy-800 text-white ring-4 ring-teal-100';
            labelClasses = 'text-navy-900 font-semibold';
          } else if (isRejected) {
            circleClasses = 'border-slate-200 bg-slate-100 text-slate-400';
            labelClasses = 'text-slate-400';
          }

          return (
            <div key={step} className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/70 p-3 sm:flex-col sm:text-center">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition ${circleClasses}`}
              >
                {isCompleted ? '✓' : index + 1}
              </div>
              <span className={`text-xs sm:text-sm ${labelClasses}`}>{step}</span>
            </div>
          );
        })}
      </div>

      {isRejected && (
        <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
          <p className="font-semibold">Status: Rejected</p>
          {rejectionReason && <p className="mt-1 text-rose-800">{rejectionReason}</p>}
        </div>
      )}
    </div>
  );
}
