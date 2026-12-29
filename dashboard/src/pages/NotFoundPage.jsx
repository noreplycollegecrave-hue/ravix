import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#11111B] text-[#F8FAFC] flex flex-col items-center justify-center px-6 text-center">
      <img src="/ravix-logo.jpg" alt="RAVIX" className="w-16 h-16 rounded-2xl mb-4 ring-2 ring-[#8B5CF6]/50" />
      <h1 className="text-4xl font-bold mb-2">404</h1>
      <p className="text-[#A1A1AA] mb-6">This page vanished into cyberspace.</p>
      <Link
        to="/"
        className="px-5 py-2.5 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-semibold transition-colors"
      >
        Back to Home
      </Link>
    </div>
  );
}
