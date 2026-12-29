export default function LoadingScreen({ message = 'Loading RAVIX...' }) {
  return (
    <div className="fixed inset-0 bg-dark flex flex-col items-center justify-center gap-6">
      {/* Animated fox */}
      <div className="relative">
        <div className="text-7xl animate-float select-none">🦊</div>
        <div className="absolute inset-0 rounded-full bg-primary/20 blur-2xl animate-pulse-slow" />
      </div>

      {/* Brand */}
      <div className="text-center">
        <h1 className="font-brand text-3xl text-text-primary tracking-widest">RAVIX</h1>
        <p className="text-text-muted text-sm mt-1">Play Together. Level Up Together.</p>
      </div>

      {/* Loading bar */}
      <div className="w-48 h-1 bg-surface rounded-full overflow-hidden">
        <div className="h-full bg-gradient-purple rounded-full animate-[loading_1.5s_ease-in-out_infinite]" />
      </div>

      <p className="text-text-muted text-xs">{message}</p>

      <style>{`
        @keyframes loading {
          0% { width: 0%; margin-left: 0%; }
          50% { width: 60%; margin-left: 20%; }
          100% { width: 0%; margin-left: 100%; }
        }
      `}</style>
    </div>
  );
}
