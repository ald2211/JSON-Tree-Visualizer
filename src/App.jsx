import { useContext, useState } from "react";
import JsonTreeFlow from "./components/JsonTreeFlow";
import { GlobalContext } from "./context/GlobalContext";

function App() {
  const [jsonInput, setJsonInput] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [searchPath, setSearchPath] = useState("");
  const { theme } = useContext(GlobalContext);

  const handleReset = () => {
    setData(null);
    setJsonInput("");
    setSearchPath("");
  };

  const handleVisualize = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      setData(parsed);
      setError("");
    } catch (err) {
      console.error(err.message);
      setError("Invalid JSON format!");
      setData(null);
    }
  };

  return (
    <div
      className={`min-h-screen p-10 transition-colors duration-300 ${
        theme === "dark"
          ? "bg-gray-900 text-gray-100"
          : "bg-gray-50 text-gray-900"
      }`}
    >
      <h1 className="text-xl font-bold mb-4 text-left">JSON Tree Visualizer</h1>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
        {/* Left Side — Input Section */}
        <div className="lg:col-span-1 flex flex-col">
          <textarea
            className={`w-full border p-3 rounded-md h-80 font-mono text-sm resize-none transition-colors duration-300 ${
              theme === "dark"
                ? "bg-gray-800 border-gray-700 text-gray-100 placeholder-gray-400"
                : "bg-white border-gray-300 text-gray-900"
            }`}
            placeholder="Enter your JSON here..."
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
          />

          <button
            onClick={handleVisualize}
            className={`mt-3 font-bold py-2 px-6 rounded-lg transition-all duration-300 cursor-pointer border ${
              theme === "dark"
                ? "border-gray-600 text-gray-200 hover:bg-gray-700"
                : "border-gray-600 text-gray-600 hover:bg-gray-600 hover:text-white"
            }`}
          >
            Visualize
          </button>

          {error && (
            <div
              className="bg-red-100 border mt-2 border-red-400 text-red-700 px-4 py-2 rounded relative"
              role="alert"
            >
              <span className="block sm:inline">{error}</span>
            </div>
          )}

          {data && (
            <div className="mt-4">
              <input
                type="text"
                placeholder="Search path (e.g. user.name or user.items[1])"
                className={`w-full border p-3 rounded font-mono text-sm transition-colors duration-300 ${
                  theme === "dark"
                    ? "bg-gray-800 border-gray-700 text-gray-100 placeholder-gray-400"
                    : "bg-white border-gray-300 text-gray-900"
                }`}
                value={searchPath}
                onChange={(e) => setSearchPath(e.target.value)}
              />
            </div>
          )}
        </div>

        {/* Right Side — JSON Visualization */}
        <div
          className={`rounded-md overflow-auto lg:col-span-2 transition-colors duration-300 border min-h-[300px] sm:min-h-[400px] md:min-h-[500px]" : "min-h-[200px] ${
            theme === "dark" ? "border-gray-700" : "border-gray-300"
          }`}
        >
          {data && (
            <JsonTreeFlow
              data={data}
              searchPath={searchPath}
              onReset={handleReset}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
