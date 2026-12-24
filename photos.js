document.querySelectorAll(".stack .image").forEach((frame) => {
  const img = document.createElement("img");
  img.alt = "Photo";
  img.hidden = true;

  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/*";
  input.hidden = true;

  const bar = document.createElement("div");
  bar.style.cssText =
    "position:absolute;left:0;right:0;bottom:6px;display:flex;justify-content:center;gap:6px";

  const show = (src) => {
    img.src = src;
    img.hidden = false;
    img.style.display = "block";
  };

  input.addEventListener("change", () => {
    const file = input.files[0];
    if (file) show(URL.createObjectURL(file));
    input.value = "";
  });

  bar.append(
    makeButton("🖼️ Add", () => input.click()),
    makeButton("📷 Take", () => openCamera(show)),
  );

  img.style.display = "none";
  frame.append(img, input, bar);
});

function makeButton(label, action) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.style.cssText =
    "padding:4px 8px;border:0;border-radius:6px;background:#c1121f;color:#fff;cursor:pointer;font-size:13px";
  button.addEventListener("click", action);
  return button;
}

async function openCamera(done) {
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: true });
  } catch {
    alert("Camera not available. Allow camera access or use Add instead.");
    return;
  }

  const overlay = document.createElement("div");
  overlay.style.cssText =
    "position:fixed;inset:0;z-index:20;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:rgba(0,0,0,0.85)";

  const video = document.createElement("video");
  video.autoplay = true;
  video.muted = true;
  video.playsInline = true;
  video.srcObject = stream;
  video.style.cssText = "max-width:90vw;max-height:70vh";

  const close = () => {
    stream.getTracks().forEach((track) => track.stop());
    overlay.remove();
  };

  const capture = makeButton("📸 Capture", () => {
    if (!video.videoWidth) return;
    const size = Math.min(video.videoWidth, video.videoHeight);
    const shot = document.createElement("canvas");
    shot.width = shot.height = size;
    shot
      .getContext("2d")
      .drawImage(
        video,
        (video.videoWidth - size) / 2,
        (video.videoHeight - size) / 2,
        size,
        size,
        0,
        0,
        size,
        size,
      );
    done(shot.toDataURL("image/jpeg", 0.9));
    close();
  });

  overlay.append(video, capture, makeButton("Cancel", close));
  document.body.append(overlay);
}
