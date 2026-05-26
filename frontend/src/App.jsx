import React, { useState } from 'react';
import VerifyProduct from './components/VerifyProduct';
import RegisterProduct from './components/RegisterProduct';

function App() {
  const [activeTab, setActiveTab] = useState('verify');

  return (
    <div className="app-container">
      <header>
        <h1>Decentralized Product Verification</h1>
        <p style={{ fontSize: '1.2rem', color: '#c5c6c7' }}>
          Ensuring authenticity using Ethereum and Cryptographic Hashing
        </p>
      </header>
      
      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '1rem' }}>
        <button 
          style={{ width: 'auto', background: activeTab === 'verify' ? 'var(--button-bg)' : 'transparent', border: '1px solid var(--button-bg)', color: activeTab === 'verify' ? '#000' : 'var(--text-highlight)' }}
          onClick={() => setActiveTab('verify')}
        >
          Verify
        </button>
        <button 
          style={{ width: 'auto', background: activeTab === 'register' ? 'var(--button-bg)' : 'transparent', border: '1px solid var(--button-bg)', color: activeTab === 'register' ? '#000' : 'var(--text-highlight)' }}
          onClick={() => setActiveTab('register')}
        >
          Register
        </button>
      </div>

      <main className="panels" style={{ display: 'flex', justifyContent: 'center' }}>
        <div style={{ width: '100%', maxWidth: '600px' }}>
          {activeTab === 'verify' ? <VerifyProduct /> : <RegisterProduct />}
        </div>
      </main>
    </div>
  );
}

export default App;
