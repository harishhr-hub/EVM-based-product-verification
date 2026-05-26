import React, { useState } from 'react';
import { getContract, getSigner, hashProductDetails } from '../utils/ethereum';
import { generatePHash } from '../utils/phash';

const RegisterProduct = () => {
  const [imageFile, setImageFile] = useState(null);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!imageFile) {
      setStatus('Error: Please upload a product image.');
      return;
    }

    setLoading(true);
    setStatus('Generating Image Hash (pHash)...');
    try {
      const pHash = await generatePHash(imageFile);

      setStatus('Requesting signature...');
      const signer = await getSigner();
      const contract = await getContract(signer);

      // Create a unique productId based on the image's perceptual hash
      const productId = hashProductDetails(pHash.toString());
      
      setStatus('Detecting product details from image...');
      let extractedDetails = "Image Registration";
      if (imageFile.name) {
        const nameWithoutExt = imageFile.name.split('.')[0]; // e.g. "Dettol_22"
        const parts = nameWithoutExt.split('_');
        if (parts.length >= 2) {
          extractedDetails = JSON.stringify({ name: parts[0], id: parts[1] });
        } else {
          extractedDetails = JSON.stringify({ name: nameWithoutExt });
        }
      }

      setStatus('Sending transaction...');
      const tx = await contract.registerProduct(productId, extractedDetails, pHash);
      
      setStatus('Waiting for confirmation...');
      await tx.wait();

      setStatus(`✅ Product successfully registered!\n\nYour Product Verification Hash is:\n\n${productId}\n\nSave this hash to verify the product later.`);
      setImageFile(null);
    } catch (error) {
      console.error(error);
      setStatus(`Error: ${error.reason || error.message}`);
    }
    setLoading(false);
  };

  return (
    <div className="glass-panel">
      <h2>Manufacturer Dashboard</h2>
      <p>Register a new product to the blockchain.</p>
      <form onSubmit={handleRegister}>
        <div style={{ margin: '10px 0', textAlign: 'left' }}>
          <label style={{ display: 'block', marginBottom: '10px', color: '#ccc', fontSize: '1.1em' }}>
            Upload Product Image to Register
          </label>
          <input 
            type="file" 
            accept="image/*"
            onChange={(e) => setImageFile(e.target.files[0])}
            disabled={loading}
            style={{ padding: '10px 0' }}
          />
        </div>
        <button type="submit" disabled={loading}>
          {loading ? 'Processing...' : 'Register Product'}
        </button>
      </form>
      {status && (
        <div className={`result ${status.startsWith('Error') ? 'result-error' : ''}`}>
          <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all', margin: 0 }}>{status}</pre>
        </div>
      )}
    </div>
  );
};

export default RegisterProduct;
