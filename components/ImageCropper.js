import { useState, useCallback } from "react";
import Cropper from "react-easy-crop";

function getCropped(imgSrc, cropArea) {
  const canvas = document.createElement("canvas");
  canvas.width = cropArea.width;
  canvas.height = cropArea.height;
  const ctx = canvas.getContext("2d");

  const img = new Image();
  img.src = imgSrc;

  return new Promise((resolve) => {
    img.onload = () => {
      ctx.drawImage(
        img,
        cropArea.x,
        cropArea.y,
        cropArea.width,
        cropArea.height,
        0,
        0,
        cropArea.width,
        cropArea.height
      );
      canvas.toBlob((blob) => resolve(blob), "image/jpeg");
    };
  });
}

export default function ImageCropper({ src, onClose, onCropped }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [pixels, setPixels] = useState(null);

  const complete = useCallback((_, areaPixels) => {
    setPixels(areaPixels);
  }, []);

  const save = async () => {
    const blob = await getCropped(src, pixels);
    onCropped(blob);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-white rounded-lg p-4 w-[90%] max-w-md">
        <h2 className="text-lg font-semibold mb-3">Crop Photo</h2>

        <div className="relative w-full h-64 bg-gray-200">
          <Cropper
            image={src}
            crop={crop}
            zoom={zoom}
            aspect={1}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={complete}
          />
        </div>

        <div className="flex justify-end mt-3 gap-3">
          <button className="px-3 py-1 bg-gray-300" onClick={onClose}>
            Cancel
          </button>
          <button className="px-3 py-1 bg-blue-600 text-white" onClick={save}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
