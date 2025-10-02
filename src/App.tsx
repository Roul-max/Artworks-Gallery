import { Palette } from 'lucide-react';
import { ArtworksTable } from './components/ArtworksTable';

function App() {
  return (
    <div className="min-h-screen">
      <header className="app-header">
        <h1 className="app-title">
          <Palette size={40} />
          Artworks Gallery
        </h1>
      </header>

      <main className="px-3 md:px-6 pb-6">
        <div className="max-w-7xl mx-auto">
          <ArtworksTable />
        </div>
      </main>
    </div>
  );
}

export default App;
