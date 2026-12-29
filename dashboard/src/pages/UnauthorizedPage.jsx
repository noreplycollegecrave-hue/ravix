import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-[#11111B] text-[#F8FAFC] flex flex-col items-center justify-center px-6 text-center">
      <ShieldAlert size={48} className="text-[#F472B6] mb-4" />
      <h1 className="text-3xl font-bold mb-2">Unauthorized</h1>
      <p className="text-[#A1A1AA] max-w-md mb-6">
        You do not have permission to access this server or page.
      </p>
      <Link
        to="/servers"
        className="px-5 py-2.5 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-semibold transition-colors"
      >
        Back to Server Select
      </Link>
    </div>
  );
}
