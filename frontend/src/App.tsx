import "./App.css";
import { RouterProvider } from "react-router-dom";
import { router } from "./routes/routes";

console.log("API URL:", import.meta.env.VITE_API_URL);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
