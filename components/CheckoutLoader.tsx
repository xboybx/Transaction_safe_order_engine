import { Loader2 } from 'lucide-react';

interface CheckoutLoaderProps {
  currentStep: number;
  steps: string[];
}

export default function CheckoutLoader({ currentStep, steps }: CheckoutLoaderProps) {
  const totalSteps = steps.length;
  const adjustedStep = Math.min(Math.max(currentStep, 1), totalSteps);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-8">
      <div className="w-full max-w-lg rounded-3xl border border-zinc-800 bg-zinc-950 p-6 text-zinc-100 shadow-2xl">
        <div className="flex items-center gap-3 border-b border-zinc-800 pb-5 text-left">
          <Loader2 className="h-6 w-6 animate-spin text-amber-400" />
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-amber-400">Order progress</p>
            <h2 className="text-xl font-semibold text-white">Processing your order</h2>
            <p className="text-sm text-zinc-400">
              Step {adjustedStep} of {totalSteps}: {steps[adjustedStep - 1]}
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {steps.map((step, index) => {
            const stepNumber = index + 1;
            const isActive = stepNumber === adjustedStep;
            const isDone = stepNumber < adjustedStep;
            const statusText = isDone ? 'Completed' : isActive ? 'In progress' : 'Pending';
            return (
              <div key={step} className="flex items-start gap-3">
                <div className={`mt-1 flex h-8 w-8 items-center justify-center rounded-full border ${isActive ? 'border-amber-400 bg-amber-400 text-zinc-950' : isDone ? 'border-emerald-500 bg-emerald-500 text-zinc-950' : 'border-zinc-700 text-zinc-500'}`}>
                  {isDone ? '✓' : stepNumber}
                </div>
                <div className="min-w-0">
                  <p className={`text-sm ${isActive ? 'font-semibold text-white' : 'text-zinc-400'}`}>
                    {step}
                  </p>
                  <p className={`mt-1 text-xs ${isActive ? 'text-amber-300' : isDone ? 'text-emerald-400' : 'text-zinc-500'}`}>
                    {statusText}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 rounded-2xl bg-zinc-900 p-4 text-sm text-zinc-400">
          If the loader stays too long, please check your backend server or network connection.
        </div>
      </div>
    </div>
  );
}
