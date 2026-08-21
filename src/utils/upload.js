export const uploadToCloudinary = async (fileUri, type) => {
  try {
    const formData = new FormData();
    const filename = fileUri.split("/").pop();
    const match = /\.(\w+)$/.exec(filename);
    const mimeType = type === "photo" ? `image/${match ? match[1] : "jpeg"}` : `audio/${match ? match[1] : "m4a"}`;

    formData.append("file", {
      uri: fileUri,
      name: filename,
      type: mimeType,
    });

    // Cloudinary Unsigned Upload Parameters
    formData.append("upload_preset", "mdm_media_preset");
    formData.append("cloud_name", "dv1f8oedo");

    const resourceType = type === "photo" ? "image" : "video"; // Cloudinary treats audio as 'video' resource type

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/dv1f8oedo/${resourceType}/upload`,
      {
        method: "POST",
        body: formData,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    const data = await response.json();
    return data.secure_url; // 👈 Returns public https://res.cloudinary.com/... URL
  } catch (err) {
    console.error("Cloudinary upload error:", err.message);
    return null;
  }
};