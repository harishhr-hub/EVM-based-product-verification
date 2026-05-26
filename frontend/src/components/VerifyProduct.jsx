import React, { useState } from 'react';
import { getContract, hashProductDetails } from '../utils/ethereum';
import { generatePHash } from '../utils/phash';

const VerifyProduct = () => {
  const [input, setInput] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    } else {
      setImageFile(null);
      setImagePreview(null);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!input && !imageFile) return;

    setLoading(true);
    setResult(null);
    setError('');

    const setProductResult = (product) => {
      let detailsObj = null;
      try {
        detailsObj = JSON.parse(product.details);
      } catch (e) {
        detailsObj = { raw: product.details };
      }

      setResult({
        manufacturer: product.manufacturer,
        timestamp: new Date(Number(product.timestamp) * 1000).toLocaleString(),
        isRegistered: product.isRegistered,
        details: detailsObj
      });
    };

    try {
      const contract = await getContract();
      
      let productId = input;

      if (imageFile && !input) {
         // Verifying ONLY by image (exact match of image)
         const pHash = await generatePHash(imageFile);
         productId = hashProductDetails(pHash.toString());
         const product = await contract.verifyProduct(productId);
         setProductResult(product);
      } else if (imageFile && input) {
         // Verifying by ID and Image (allows slight visual differences)
         const pHash = await generatePHash(imageFile);
         const data = await contract.verifyProductByImage(input, pHash);
         const isAuthentic = data[0];
         const distance = data[1];
         const product = data[2];
         
         if (!isAuthentic) {
             throw new Error(`Fake Product Detected! Image mismatch. (Distance: ${distance})`);
         }
         
         setProductResult(product);
      } else {
         // Verifying ONLY by ID
         if (!input.startsWith('0x') || input.length !== 66) {
           throw new Error("Invalid Product Hash format. Must be a 32-byte hex string starting with 0x.");
         }
         const product = await contract.verifyProduct(productId);
         setProductResult(product);
      }

      setError('');
    } catch (err) {
      console.error(err);
      let errorMsg = err.reason || err.message || "Failed to verify product.";
      if (errorMsg.includes("Product not found")) {
        errorMsg = "Fake Product! This product is not registered on the blockchain.";
      }
      setError(errorMsg);
    }
    setLoading(false);
  };

  return (
    <div className="glass-panel">
      <h2>Consumer Verification</h2>
      <p>Verify product authenticity via Blockchain.</p>
      
      <form onSubmit={handleVerify}>
        <input 
          type="text" 
          placeholder="Enter Product Hash (Optional if uploading image)" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
          style={{ marginBottom: '10px' }}
        />
        
        <div style={{ margin: '10px 0', textAlign: 'left' }}>
          <label style={{ display: 'block', marginBottom: '10px', color: '#ccc', fontSize: '1.1em' }}>
            Or Upload Product Image to Verify
          </label>
          <input 
            type="file" 
            accept="image/*"
            onChange={handleImageChange}
            disabled={loading}
            style={{ padding: '10px 0' }}
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Verifying...' : 'Verify Authenticity'}
        </button>
      </form>

      {error && (
        <div className="result result-error">
          <p><strong>Verification Failed</strong></p>
          <p>{error}</p>
        </div>
      )}

      {result && (
        <div className="result" style={{ borderColor: '#66fcf1' }}>
          <p style={{ color: '#66fcf1', fontWeight: 'bold', margin: '0 0 10px 0', fontSize: '1.2em' }}>✅ Product is Verified</p>
          {result.details && result.details.name && (
            <p><strong>Product Name:</strong> {result.details.name}</p>
          )}
          {result.details && result.details.id && (
            <p><strong>Product ID:</strong> {result.details.id}</p>
          )}
          {result.details && result.details.raw && result.details.raw !== "Image Registration" && (
            <p><strong>Details:</strong> {result.details.raw}</p>
          )}
          <p><strong>Manufacturer:</strong> <span style={{wordBreak: 'break-all'}}>{result.manufacturer}</span></p>
          <p><strong>Registered On:</strong> {result.timestamp}</p>
          {imagePreview && (
            <div style={{ marginTop: '15px', textAlign: 'center' }}>
              <img src={imagePreview} alt="Verified Product" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '8px', border: '2px solid #66fcf1' }} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default VerifyProduct;
