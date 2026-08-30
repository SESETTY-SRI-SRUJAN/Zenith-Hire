import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
      <div className="text-center max-w-2xl">
        <h1 className="text-4xl font-bold text-gray-900 mb-6">Welcome to ZenithHire</h1>
        <p className="text-lg text-gray-600 mb-8">
          A trusted digital recruitment platform for India&apos;s blue-collar workforce.
        </p>
        <div className="flex gap-4 justify-center">
          <Link 
            href="/login"
            className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition"
          >
            Login
          </Link>
          <Link 
            href="/register"
            className="px-6 py-3 bg-white text-blue-600 border border-blue-600 font-medium rounded-lg hover:bg-blue-50 transition"
          >
            Register
          </Link>
        </div>
      </div>
    </div>
  );
}
