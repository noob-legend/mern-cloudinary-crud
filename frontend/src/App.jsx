import { useEffect, useState } from "react";
import axios from "axios";

function App() {
  const [images, setImages] = useState([]);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);

  const fetchImages = async () => {
    const res = await axios.get("http://localhost:5000/api/images");
    setImages(res.data);
  };

  useEffect(() => {
    fetchImages();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("title", title);
    formData.append("image", file);

    await axios.post("http://localhost:5000/api/images/upload", formData);
    setTitle("");
    setFile(null);
    fetchImages();
  };

  const handleDelete = async (id) => {
    await axios.delete(`http://localhost:5000/api/images/${id}`);
    fetchImages();
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-center text-blue-600">
        MERN CRUD Cloudinary
      </h1>

      <form
        onSubmit={handleUpload}
        className="mb-8 flex flex-col md:flex-row gap-3 items-center"
      >
        <input
          type="text"
          placeholder="Title"
          className="border p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-400"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          type="file"
          className="border p-2 rounded-lg file:border-0 file:bg-blue-500 file:text-white file:px-4 file:py-2 file:rounded-lg cursor-pointer"
          onChange={(e) => setFile(e.target.files[0])}
        />
        <button className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition">
          Upload
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {images.map((img) => (
          <div
            key={img._id}
            className="bg-white shadow-md rounded-lg overflow-hidden hover:shadow-xl transition"
          >
            <img
              src={img.imageUrl}
              alt={img.title}
              className="w-full h-48 object-cover"
            />
            <div className="p-4 flex flex-col gap-2">
              <p className="font-semibold text-gray-800 text-center">
                {img.title}
              </p>
              <div className="flex justify-center gap-3 mt-2">
                <button
                  onClick={() => handleDelete(img._id)}
                  className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
                >
                  Delete
                </button>
                <a
                  href={img.imageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition"
                >
                  View
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
