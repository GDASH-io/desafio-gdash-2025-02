import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav>
      {/* Header/Navigation */}
      <header className="sticky max-w-dvw top-0 z-10 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <div className="text-3xl">🌤️</div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
                WeatherInsights
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                to="/login">
                <button className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold py-2 px-6 rounded-full hover:shadow-lg transition-all duration-300 hover:scale-105">
                  Entrar
                </button>
              </Link>
            </div>
          </div>
        </div>
      </header>
    </nav>
  );
}