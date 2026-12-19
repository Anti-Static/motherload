const cameraInput = document.getElementById("camera-input");
const takePhotoBtn = document.getElementById("take-photo-btn");
const uploadStatus = document.getElementById("upload-status");

// Trigger the native phone camera when the player taps your button
document.addEventListener("DOMContentLoaded", () => {
      takePhotoBtn.addEventListener("click", () => {
        cameraInput.click();
      });


      // Handle the photo once the player snaps it and taps "Use Photo"
      cameraInput.addEventListener("change", async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        uploadStatus.textContent = "Compressing & uploading...";
        takePhotoBtn.disabled = true;

        try {
          // 1. Resize and compress to a ~800px wide JPEG Base64 string
          const base64Photo = await compressImage(file, 800, 0.7);

          // 2. Get current player UID and save to a dedicated /photos node
          const uid = firebase.auth().currentUser.uid;
          const clueId = "clue_1"; // Replace with your dynamic clue ID

          await firebase.database().ref(`hunt/photos/${clueId}/${uid}`).set({
            image: base64Photo,
            timestamp: firebase.database.ServerValue.TIMESTAMP
          });

          uploadStatus.textContent = "Photo uploaded!";
        } catch (error) {
          console.error("Photo upload failed:", error);
          uploadStatus.textContent = "Upload failed. Please try again.";
        } finally {
          takePhotoBtn.disabled = false;
          cameraInput.value = ""; // Reset input so they can retake if needed
        }
      });
    }
    // Helper: Resizes an image file on an off-screen canvas and returns a Base64 string
    function compressImage(file, maxWidth = 800, quality = 0.7) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);

        reader.onload = (e) => {
          const img = new Image();
          img.src = e.target.result;

          img.onload = () => {
            // Calculate new dimensions while preserving aspect ratio
            let width = img.width;
            let height = img.height;
            if (width > maxWidth) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            }

            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;

            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, width, height);

            // Export compressed JPEG data URL ("data:image/jpeg;base64,...")
            const compressedDataUrl = canvas.toDataURL("image/jpeg", quality);
            resolve(compressedDataUrl);
          };

          img.onerror = (err) => reject(err);
        };

        reader.onerror = (err) => reject(err);
      });
    }
