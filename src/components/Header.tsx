// src/components/Header.tsx

export type HeaderProps = {
  onOpenHistory: () => void;
};

export function Header({ onOpenHistory }: HeaderProps) {
  return (
    <header className="w-full bg-gradient-to-r from-blue-800 via-blue-700 to-sky-600 text-white shadow-lg">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">

        {/* Logo + App Title */}
        <div className="flex items-center gap-4">
          <img
            src="/University_Name_Correct_Logo_Usage3.png"
            alt="CUNY Logo"
            className="h-14 w-auto rounded-md shadow-md"
          />
          <h1 className="text-4xl font-extrabold tracking-tight">
            CUNY 311 App
          </h1>
        </div>

        {/* Tagline + History Button */}
        <div className="flex items-center">
          <div className="flex items-center gap-2 text-[10px] font-semibold text-blue-200 uppercase tracking-[0.16em]">
            <span>Report</span>
            <span>•</span>
            <span>Resolve</span>
            <span>•</span>
            <span>Improve</span>
          </div>

          <button
            onClick={onOpenHistory}
            className="ml-6 rounded-lg bg-red-600 px-5 py-2 text-xs font-semibold text-white shadow-md transition hover:bg-red-700"
          >
            View History
          </button>
        </div>

      </div>
    </header>
  );
}
