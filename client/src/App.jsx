import { useState, useRef, useEffect } from 'react';
import html2canvas from 'html2canvas';
import "./App.css"

const initialImages = [
  { id: 1, url: "https://picsum.photos/id/237/200/300", title: "One" },
  { id: 2, url: "https://picsum.photos/id/238/200/300", title: "Two" },
  { id: 3, url: "https://picsum.photos/id/239/200/300", title: "Three" },
]

export default function GalleryFeedback(){
  const [images, setImages] = useState(initialImages);
  const [draggedId, setDraggedId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null); 
  const galleryRef = useRef(null); // Reference to gallery DOM element

  const ws = useRef(null);

  useEffect(() =>{
    ws.current = new WebSocket("ws://localhost:3001");

    //telling what we want to do when we get a new message 
    ws.current.onmessage = (msg) => {
      const data = JSON.parse(msg.data);
      if (data.type === 'upload' || data.type == 'reorder'){
        setImages(data.images); // what type of message either upload 
      }

    }

    return() => ws.current.close();

  })

  const broadcast = (type, updatedImages) => {
    ws.current?.send(JSON.stringify({type, images: updatedImages})); //sending imformation to the server 

  }
 
  // Drag & drop handlers
  const handleDragStart = (id) => setDraggedId(id); 
  const handleDrop = (targetId) => {
    if(draggedId === targetId) return;
    const draggedIndex = images.findIndex(i => i.id === draggedId); 
    const targetIndex = images.findIndex(i => i.id === targetId); 
    const newImages = [...images]; 
    const [moved] = newImages.splice(draggedIndex, 1); 
    newImages.splice(targetIndex, 0, moved); 
    setImages(newImages); 
    broadcast("reorder", newImages);
    setDraggedId(null); 
    setHoveredId(null); 
  }

  // File upload handler
  const handleUpload = (e) => {
    const files = Array.from(e.target.files);
    const newImages = files.map((file, idx) => ({
      id: Date.now() + idx, 
      url: URL.createObjectURL(file), 
      title: file.name,
    })); // make copy of new images and sends server to upload 
    const updated = [...images, ...newImages]
    setImages(updated); 
    broadcast("upload", updated);
  }

  // New: Download the gallery as one image
  const handleDownloadGalleryImage = async () => {
    if (!galleryRef.current) return;

    const canvas = await html2canvas(galleryRef.current, { useCORS: true });
    const dataURL = canvas.toDataURL("image/png");

    const link = document.createElement("a");
    link.href = dataURL;
    link.download = "gallery.png";
    link.click();
  }

  return(
    <div>
      <input 
        type="file"
        multiple
        onChange={handleUpload}
        style={{ margin: "16px 0" }}
      />

      <button onClick={handleDownloadGalleryImage} style={{ marginBottom: "16px" }}>
        Download Gallery as Image
      </button>

      {/* Attach ref here */}
      <div className="gallery" ref={galleryRef}>
        {images.map(img => (
          <div key={img.id}
            draggable
            onDragStart={() => handleDragStart(img.id)}
            onDragOver={(e) => {
              e.preventDefault(); 
              setHoveredId(img.id)
            }}
            onDragLeave={() => setHoveredId(null)}
            onDrop={() => handleDrop(img.id)}
            className={`gallery-item ${draggedId === img.id ? "dragged" :""} 
            ${hoveredId === img.id && draggedId !== img.id ? "hovered" : ""}`}
          >
            <img src={img.url} alt={img.title}/>
          </div>
        ))}
      </div>
    </div>
  )
}



