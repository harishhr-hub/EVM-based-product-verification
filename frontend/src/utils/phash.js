export const generatePHash = (file) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.crossOrigin = "Anonymous";
    
    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      
      // Resize to 8x8 pixels
      canvas.width = 8;
      canvas.height = 8;
      ctx.drawImage(img, 0, 0, 8, 8);
      
      const imgData = ctx.getImageData(0, 0, 8, 8).data;
      const grayscales = [];
      let total = 0;
      
      // Convert to grayscale and sum for mean calculation
      for (let i = 0; i < imgData.length; i += 4) {
        // Human perception weighting: 0.299*R + 0.587*G + 0.114*B
        const r = imgData[i];
        const g = imgData[i+1];
        const b = imgData[i+2];
        const gray = Math.floor(r * 0.299 + g * 0.587 + b * 0.114);
        grayscales.push(gray);
        total += gray;
      }
      
      // Calculate mean intensity
      const mean = total / 64;
      let hashStr = "";
      
      // Generate 64-bit hash: 1 if >= mean, else 0
      for (let i = 0; i < 64; i++) {
        hashStr += grayscales[i] >= mean ? "1" : "0";
      }
      
      // Convert 64-bit binary string to BigInt
      resolve(BigInt("0b" + hashStr));
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image for hashing"));
    };
    
    img.src = url;
  });
};
