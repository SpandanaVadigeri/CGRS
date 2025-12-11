export default function Navbar({ user, onLogout }) {
  return (
    <nav className="bg-blue-600 text-white px-6 py-3 flex justify-between">
      <h1 className="font-bold text-xl">CGRS</h1>
      <div className="flex gap-4 items-center">
        <span>{user?.fullName}</span>
        <button
          onClick={onLogout}
          className="bg-red-500 px-3 py-1 rounded"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
