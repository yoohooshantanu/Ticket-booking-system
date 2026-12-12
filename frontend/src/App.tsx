import { Route, Routes } from 'react-router-dom';

/**
 * Root application router shell; feature routes and pages will be added in later steps.
 */
export function App() {
  return (
    <main className="min-h-screen p-6">
      <Routes>
        <Route path="/" element={<h1>Event Ticket Booking System</h1>} />
      </Routes>
    </main>
  );
}

export default App;
